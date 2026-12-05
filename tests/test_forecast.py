import copy
from datetime import datetime, timezone, timedelta
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import forecast as f
from accuracy import report

NOW = datetime(2026, 10, 18, 12, tzinfo=timezone.utc)


def payload(fields=f.WIND):
    start = NOW.replace(hour=0)
    return {'latitude': 50.2, 'longitude': -3.7, 'utc_offset_seconds': 0,
            'hourly_units': fields.copy(),
            'hourly': {'time': [(start + timedelta(hours=i)).strftime('%Y-%m-%dT%H:%M') for i in range(168)],
                       **{k: [20 if k == 'wind_speed_10m' else 25 if k == 'wind_gusts_10m' else 2 for _ in range(168)] for k in fields}}}


class ForecastTests(unittest.TestCase):
    def test_pressure_trend_boundaries(self):
        self.assertIsNone(f.pressure_trend(None))
        self.assertEqual(f.pressure_trend(0), 'steady')
        for value, suffix in ((0.1, '_slowly'), (1.5, '_slowly'),
                              (1.6, ''), (3.5, ''), (3.6, '_quickly'),
                              (6.0, '_quickly'), (6.1, '_very_rapidly')):
            self.assertEqual(f.pressure_trend(value), 'rising' + suffix)
            self.assertEqual(f.pressure_trend(-value), 'falling' + suffix)

    def test_optional_pressure_and_tendency(self):
        p = payload({**f.WIND, **f.WEATHER, 'pressure_msl': 'hPa'})
        p['hourly']['pressure_msl'] = [1010 - i * 0.5 for i in range(168)]
        with patch.object(f, 'request_json', return_value=p) as get:
            s = f.collect('south_milton', 'wind', NOW)
        self.assertIn('pressure_msl', get.call_args.args[0])
        self.assertEqual(s['pressure_status'], 'ok')
        self.assertEqual(s['weather_status'], 'ok')
        self.assertIsNone(s['rows'][2]['pressure_tendency_3h'])
        self.assertEqual(s['rows'][3]['pressure_tendency_3h'], -1.5)
        self.assertEqual(s['rows'][3]['pressure_trend'], 'falling_slowly')
        self.assertIsNone(s['rows'][2]['pressure_trend'])
        p['hourly']['pressure_msl'][0] = None
        with patch.object(f, 'request_json', return_value=p):
            s = f.collect('south_milton', 'wind', NOW)
        self.assertEqual(s['pressure_status'], 'partial')
        self.assertIsNone(s['rows'][3]['pressure_tendency_3h'])
        self.assertEqual(s['rows'][4]['pressure_tendency_3h'], -1.5)
        del p['hourly']['pressure_msl']
        with patch.object(f, 'request_json', return_value=p):
            s = f.collect('south_milton', 'wind', NOW)
        self.assertEqual(s['status'], 'ok')
        self.assertEqual(s['weather_status'], 'ok')
        self.assertEqual(s['pressure_status'], 'unavailable')

    def test_normalization_and_rejections(self):
        good = payload()
        rows = f.normalize(good, f.WIND, NOW)
        self.assertEqual(len(rows), 168)
        self.assertEqual(rows[0]['valid_time'], '2026-10-18T00:00:00+00:00')
        for mutate in (lambda p: p['hourly_units'].update(wind_speed_10m='km/h'),
                       lambda p: p['hourly']['wind_speed_10m'].__setitem__(0, None),
                       lambda p: p['hourly']['wind_speed_10m'].__setitem__(0, float('nan')),
                       lambda p: p['hourly']['time'].pop(),
                       lambda p: p.update(utc_offset_seconds=3600)):
            bad = copy.deepcopy(good)
            mutate(bad)
            with self.assertRaises(ValueError):
                f.normalize(bad, f.WIND, NOW)

    def test_collection_failure_and_freshness(self):
        with patch.object(f, 'request_json', side_effect=ValueError('bad source')):
            s = f.collect('prawle', 'wind', NOW)
        self.assertEqual(s['status'], 'error')
        self.assertFalse(f.fresh(s, NOW))
        self.assertEqual(s['rows'], [])
        with patch.object(f, 'request_json', return_value=payload()):
            s = f.collect('prawle', 'wind', NOW)
        self.assertIsNone(s['issue_time'])
        self.assertTrue(f.fresh(s, NOW))
        self.assertTrue(f.fresh(s, NOW + timedelta(hours=4)))
        self.assertFalse(f.fresh(s, NOW + timedelta(hours=27)))
        self.assertFalse(f.fresh(s, NOW - timedelta(seconds=1)))

    def test_wind_fallback_after_primary_failure(self):
        with patch.object(f, 'request_json', side_effect=[TimeoutError('TLS timeout'), payload()]) as get:
            snapshot = f.collect('south_milton', 'wind', NOW)
        self.assertEqual(snapshot['status'], 'ok')
        self.assertTrue(snapshot['fallback_used'])
        self.assertEqual(snapshot['model_selection'], 'gfs_global')
        self.assertIn('https://weather.tk.gg/v1/forecast', get.call_args_list[1].args[0])
        self.assertIn('https://api.open-meteo.com/v1/forecast', get.call_args_list[0].args[0])
        self.assertEqual(len(snapshot['rows']), 168)

    def test_network_failure_categories(self):
        import socket
        import ssl
        from urllib.error import URLError
        self.assertEqual(f.network_failure(URLError(socket.gaierror(-2, 'no DNS')),
                         'https://api.open-meteo.com/v1/forecast', 1), 'DNS resolution')
        self.assertEqual(f.network_failure(URLError(ssl.SSLError('handshake timed out')),
                         'https://api.open-meteo.com/v1/forecast', 1), 'TLS handshake/verification')

    def test_missing_feeds_still_seven_days(self):
        result = f.assessments([], {'south_milton': None, 'bigbury': None}, NOW)
        for place in result['locations'].values():
            self.assertEqual(len(place['daily']), 7)
            self.assertTrue(all(d['status'] == 'HEADS-UP' for d in place['daily']))

    def test_config_validation(self):
        with self.assertRaises((KeyError, ValueError)):
            f.validate_rules({'south_milton': {'min_wind_knots': -1}, 'bigbury': None})

    def test_accuracy_deduplicates_and_excludes_hindsight(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'docs').mkdir()
            (root / 'archive/forecasts').mkdir(parents=True)
            obs = {'observation_time': NOW.isoformat(), 'wind_speed_knots': 18,
                   'status': 'ok', 'stale': False, 'warnings': []}
            (root / 'docs/history.json').write_text(json.dumps([obs, obs, {**obs, 'stale': True}]))
            snapshots = []
            for hours, speed in ((2, 19), (1, 20), (-1, 99)):
                snapshots.append({'snapshots': [{'location': 'prawle', 'kind': 'wind', 'status': 'ok',
                    'retrieved_at': (NOW - timedelta(hours=hours)).isoformat(),
                    'rows': [{'valid_time': NOW.isoformat(), 'wind_speed_10m': speed}]}]})
            (root / 'archive/forecasts/2026-10-18.jsonl').write_text('\n'.join(map(json.dumps, snapshots)))
            metric = report(root, NOW)['metrics'][0]
            self.assertEqual(metric['samples'], 1)
            self.assertEqual(metric['bias_knots'], 2)
            self.assertEqual(metric['mae_knots'], 2)

    def test_main_preserves_attempts_and_publishes_failure(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'config').mkdir()
            (root / 'config/wingfoil.json').write_text('{"south_milton":null,"bigbury":null}')
            original = f.collect
            def failure(loc, kind, now):
                with patch.object(f, 'request_json', side_effect=ValueError('offline failure')):
                    return original(loc, kind, now)
            with patch.object(f, 'ROOT', root), patch.object(f, 'collect', side_effect=failure), patch('coastal.get', side_effect=TimeoutError):
                self.assertEqual(f.main(), 1)
                self.assertEqual(f.main(), 1)
            lines = next((root / 'archive/forecasts').glob('*.jsonl')).read_text().splitlines()
            self.assertEqual(len(lines), 2)
            public = json.loads((root / 'docs/forecast.json').read_text())
            self.assertEqual(len(public['snapshots']), 2)
            self.assertEqual({(s['location'], s['kind']) for s in public['snapshots']}, {('south_milton', 'wind'), ('south_milton', 'marine')})
            self.assertTrue(all(s['status'] == 'error' for s in public['snapshots']))


class RetryAndHealthTests(unittest.TestCase):
    def test_retry_only_transient_http_errors(self):
        from urllib.error import HTTPError
        for code, attempts in ((403, 1), (429, 3), (503, 3)):
            with patch.object(f, 'urlopen', side_effect=HTTPError('https://example.com', code, 'failure', {}, None)) as get, patch.object(f.time, 'sleep'):
                with self.assertRaises(HTTPError):
                    f.request_json('https://example.com')
                self.assertEqual(get.call_count, attempts)

    def test_read_time_health_rejects_stopped_and_partial_collection(self):
        from forecast_health import check
        sources = [{'location': loc, 'kind': kind, 'status': 'ok', 'retrieved_at': NOW.isoformat()}
                   for loc in ('south_milton',) for kind in ('wind', 'marine')]
        ratings = {'generated_at': NOW.isoformat(), 'locations': {'south_milton': {}, 'bigbury': {}}}
        self.assertTrue(check({'snapshots': sources, 'retrieved_at': NOW.isoformat()}, ratings, NOW))
        self.assertTrue(check({'snapshots': sources, 'retrieved_at': NOW.isoformat()}, ratings, NOW + timedelta(hours=4)))
        self.assertFalse(check({'snapshots': sources, 'retrieved_at': NOW.isoformat()}, ratings, NOW + timedelta(hours=27)))
        self.assertFalse(check({'snapshots': sources[:-1], 'retrieved_at': NOW.isoformat()}, ratings, NOW))


    def test_read_time_health_rejects_mixed_generations(self):
        from forecast_health import check
        sources = [{'location': loc, 'kind': kind, 'status': 'ok', 'retrieved_at': NOW.isoformat()}
                   for loc in ('south_milton',) for kind in ('wind', 'marine')]
        bundle = {'retrieved_at': NOW.isoformat(), 'snapshots': sources}
        ratings = {'generated_at': (NOW - timedelta(minutes=10)).isoformat(),
                   'locations': {'south_milton': {}, 'bigbury': {}}}
        self.assertFalse(check(bundle, ratings, NOW))

    def test_selective_recovery(self):
        for good, bad in (('wind', 'marine'), ('marine', 'wind')):
            with self.subTest(good=good):
                retained = {'location': 'south_milton', 'kind': good, 'status': 'ok',
                            'retrieved_at': NOW.isoformat(), 'rows': [{} for _ in range(168)], 'weather_status': 'ok'}
                failed = {'location': 'south_milton', 'kind': bad, 'status': 'error'}
                later = NOW + timedelta(hours=1)
                with patch.object(f, 'collect', return_value=failed) as collect:
                    result = f.recover_sources({'snapshots': [retained, failed]}, later)
                    collect.assert_called_once_with('south_milton', bad, later)
                    self.assertIn(retained, result)
                with patch.object(f, 'collect', return_value=failed) as collect:
                    f.recover_sources({'snapshots': [retained, failed]}, NOW + timedelta(days=1))
                    self.assertEqual(collect.call_count, 2)

    def test_missing_weather_retries_without_losing_wind(self):
        later = NOW + timedelta(hours=1)
        wind = {'location':'south_milton','kind':'wind','status':'ok','retrieved_at':NOW.isoformat(),'rows':[{} for _ in range(168)],'weather_status':'unavailable'}
        marine = {**wind,'kind':'marine'}
        with patch.object(f,'collect',return_value={'status':'error','error':'timeout'}) as collect:
            result = f.recover_sources({'snapshots':[wind,marine]},later)
            collect.assert_called_once_with('south_milton','wind',later)
            kept = next(s for s in result if s['kind']=='wind')
            self.assertEqual(kept['rows'],wind['rows'])
            self.assertEqual(kept['retrieved_at'],wind['retrieved_at'])
            self.assertEqual(kept['recovery_error'],'timeout')
        updated = {**wind,'weather_status':'ok','retrieved_at':later.isoformat()}
        with patch.object(f,'collect',return_value=updated):
            self.assertIn(updated,f.recover_sources({'snapshots':[wind,marine]},later))

    def test_recovered_bundle_health(self):
        from forecast_health import check
        later = NOW + timedelta(hours=1)
        sources = [{'location': 'south_milton', 'kind': kind, 'status': 'ok',
                    'retrieved_at': stamp.isoformat()} for kind, stamp in (('wind', NOW), ('marine', later))]
        bundle = {'retrieved_at': later.isoformat(), 'snapshots': sources}
        ratings = {'generated_at': later.isoformat(), 'locations': {'south_milton': {}, 'bigbury': {}}}
        self.assertTrue(check(bundle, ratings, later))
        sources[0]['retrieved_at'] = (NOW - timedelta(days=1)).isoformat()
        self.assertFalse(check(bundle, ratings, later))

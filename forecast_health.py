"""Recalculate publication freshness at read time (exit 1 if unhealthy)."""
from datetime import datetime, timezone
import json
import sys
from forecast import ROOT, EXPECTED_SOURCES, fresh, utc, MAX_AGE, UK


def check(bundle, ratings, now):
    expected = EXPECTED_SOURCES
    sources = bundle.get('snapshots', [])
    seen = {(s.get('location'), s.get('kind')) for s in sources}
    if seen != expected or len(sources) != len(expected):
        return False
    try:
        age = (now - utc(ratings['generated_at'])).total_seconds()
        return (bundle['retrieved_at'] == ratings['generated_at']
                and all(fresh(s, now) and utc(s['retrieved_at']) <= utc(bundle['retrieved_at']) and utc(s['retrieved_at']).astimezone(UK).date() == utc(bundle['retrieved_at']).astimezone(UK).date() for s in sources)
                and 0 <= age <= MAX_AGE
                and set(ratings['locations']) == {'south_milton', 'bigbury'})
    except (KeyError, ValueError, TypeError):
        return False


if __name__ == '__main__':
    try:
        ok = check(json.loads((ROOT / 'docs/forecast.json').read_text()),
                   json.loads((ROOT / 'docs/assessments.json').read_text()),
                   datetime.now(timezone.utc))
    except (OSError, ValueError):
        ok = False
    print('Forecast publication fresh' if ok else 'Forecast publication missing, stale or unhealthy')
    sys.exit(0 if ok else 1)

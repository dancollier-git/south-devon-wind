"""Bantham modelled surf and regional tide predictions, not navigation data."""
import os, json, math
from datetime import datetime, timedelta, timezone
from urllib.request import Request, urlopen
from urllib.parse import urlencode
from zoneinfo import ZoneInfo
UK = ZoneInfo('Europe/London')
SURF = 'https://swellotter.com/api/v1/forecast/bantham?days=7&hourly=true&step=1'
def get(url, headers=None):
    with urlopen(Request(url, headers={'User-Agent':'south-devon-wind-test', **(headers or {})}), timeout=30) as response:
        return json.load(response)
def stamp(value):
    t = datetime.fromisoformat(value.replace('Z','+00:00'))
    return (t if t.tzinfo else t.replace(tzinfo=UK)).astimezone(timezone.utc)
def tides(events, source, now, attribution):
    rows = sorted([{'time':stamp(e['time']).isoformat(),'type':e['type'],'height_m':e.get('height_m', e.get('height'))} for e in events],key=lambda e:e['time'])
    if any(isinstance(e['height_m'], bool) or not isinstance(e['height_m'], (int,float)) or not math.isfinite(e['height_m']) for e in rows):
        raise ValueError('Invalid tide height')
    if len(rows)<24 or any(e['type'] not in ('high','low') for e in rows) or any(a['type']==b['type'] or a['time']>=b['time'] for a,b in zip(rows,rows[1:])):
        raise ValueError('Incomplete tide events')
    today=now.astimezone(UK).date()
    if any(not any(stamp(e['time']).astimezone(UK).date()==today+timedelta(days=i) and e['type']=='low' for e in rows) for i in range(7)):
        raise ValueError('Missing tide dates')
    return {'status':'ok','source':source,'retrieved_at':now.isoformat(),'local_station_verified':True,'coverage_start':rows[0]['time'],'coverage_end':rows[-1]['time'],'events':rows,'attribution':attribution,'offset_minutes':0}
def collect(now, previous=None):
    previous=previous or {}
    out={}
    def current(key):
        v=previous.get(key,{})
        return v.get('status')=='ok' and stamp(v['retrieved_at']).astimezone(UK).date()==now.astimezone(UK).date()
    for key in ('surf','tides'):
        if current(key): out[key]=previous[key]
    if len(out)<2:
        try:
            d=get(SURF)
            if d['spot']['id']!='bantham' or d['timezone']!='Europe/London': raise ValueError('Wrong spot or timezone')
            if [x['date'] for x in d['days']] != [(now.astimezone(UK).date()+timedelta(days=i)).isoformat() for i in range(7)]: raise ValueError('Wrong dates')
            if 'surf' not in out:
                rows=d['hourly']
                if len(rows)<160 or any(not isinstance(x['surf_ft'],(int,float)) or not math.isfinite(x['surf_ft']) or x['surf_ft']<0 for x in rows): raise ValueError('Invalid surf')
                out['surf']={'status':'ok','source':'Swell Otter Bantham','retrieved_at':now.isoformat(),'attribution':d['attribution'],'rows':rows,'days':d['days']}
            if 'tides' not in out:
                out['tides']=tides([e for day in d['days'] for e in day['tides']],'Swell Otter Bantham (regional proxy)',now,d['attribution'])
        except Exception as exc:
            for key in ('surf','tides'):
                out.setdefault(key,{'status':'error','error':type(exc).__name__,'retrieved_at':now.isoformat()})
    if out['tides']['status']!='ok':
        try:
            d=get('https://api.tides.watch/v1/tides?'+urlencode({'lat':50.263,'lon':-3.862,'days':7,'max_km':50,'start':now.astimezone(UK).date().isoformat()}),{'x-api-key':os.environ['TIDES_API_KEY']})
            events=d.get('extremes',d.get('tides',[]))
            out['tides']=tides(events,'Tides.watch Devonport (regional proxy)',now,d.get('attribution'))
        except Exception as exc:
            out['tides']['fallback_error']=type(exc).__name__ + (f' HTTP {exc.code}' if hasattr(exc, 'code') else '')
    return out

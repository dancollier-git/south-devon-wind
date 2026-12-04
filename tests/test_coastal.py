import unittest
from unittest.mock import patch
from datetime import datetime, timezone, timedelta
import coastal

class CoastalTests(unittest.TestCase):
    def setUp(self):
        self.now=datetime(2026,12,4,2,tzinfo=timezone.utc)
        self.days=[]
        for i in range(7):
            day=self.now+timedelta(days=i)
            self.days.append({'date':day.date().isoformat(),'tides':[{'time':day.replace(hour=h).isoformat(),'type':k,'height_m':2} for h,k in [(1,'high'),(7,'low'),(13,'high'),(19,'low')]]})
        self.data={'spot':{'id':'bantham'},'timezone':'Europe/London','days':self.days,'hourly':[{'surf_ft':1.5} for _ in range(168)],'attribution':'test'}
    @patch('coastal.get')
    def test_primary_and_recovery(self,get):
        get.return_value=self.data
        result=coastal.collect(self.now)
        self.assertEqual(result['surf']['status'],'ok')
        self.assertEqual(result['tides']['status'],'ok')
        self.assertEqual(result['tides']['offset_minutes'],0)
        self.assertEqual(coastal.collect(self.now+timedelta(hours=1),result),result)
        self.assertEqual(get.call_count,1)
    @patch.dict('os.environ',{'TIDES_API_KEY':'test'})
    @patch('coastal.get')
    def test_fallback(self,get):
        get.side_effect=[TimeoutError(),{'extremes':[{'time':e['time'],'type':e['type'],'height':e['height_m']} for d in self.days for e in d['tides']]}]
        result=coastal.collect(self.now)
        self.assertEqual(result['surf']['status'],'error')
        self.assertEqual(result['tides']['status'],'ok')
        self.assertIn('Tides.watch',result['tides']['source'])
        self.assertEqual(result['tides']['events'][0]['height_m'],2)
    @patch.dict('os.environ',{'TIDES_API_KEY':'test'})
    @patch('coastal.get',side_effect=TimeoutError)
    def test_both_fail(self,get):
        result=coastal.collect(self.now)
        self.assertEqual(result['surf']['status'],'error')
        self.assertEqual(result['tides']['status'],'error')
        self.assertIn('fallback_error',result['tides'])

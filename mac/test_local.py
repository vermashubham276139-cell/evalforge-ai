from unittest import TestCase
from tempfile import TemporaryDirectory
from unittest.mock import patch
from pathlib import Path
import engine as e

class OfflineTests(TestCase):
    def setUp(self):
        folder=TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        db=patch.object(e,'DB',Path(folder.name)/'test.sqlite')
        db.start()
        self.addCleanup(db.stop)

    def test_persist(self):
        i=e.dispatch('/datasets-api',e.SAMPLE)['id']
        self.assertEqual(e.dispatch('/datasets-api')[1],dict(e.SAMPLE,id=i))
        r=e.dispatch('/runs',e.SAMPLE)
        self.assertEqual(e.dispatch('/summary')[0]['id'],r['id'])
        self.assertEqual(e.dispatch('/runs/1')['runs'],r['runs'])

    def test_retrieval(self):
        for k,expected in [(1,9),(2,11)]:
            result=e.dispatch('/runs',dict(e.SAMPLE,k=k))
            self.assertAlmostEqual(result['runs'][1]['recall'],expected/12)

    def test_balance(self):
        x,y=e.dispatch('/runs',dict(e.SAMPLE,weight=0))['runs']
        self.assertEqual(x['recall'],y['recall'])
        self.assertEqual(x['mrr'],y['mrr'])

    def test_reject(self):
        for extra in [dict(weight=110),dict(k=0),dict(cases=[['q','a','missing']])]:
            with self.assertRaises(ValueError):
                e.dispatch('/runs',{**e.SAMPLE,**extra})
        self.assertEqual(e.dispatch('/summary'),[])

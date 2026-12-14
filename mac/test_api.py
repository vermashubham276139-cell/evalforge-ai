import unittest
import tempfile
from unittest.mock import patch
from pathlib import Path
from fastapi.testclient import TestClient
import engine as app
from app import app as api


class Tests(unittest.TestCase):
    def setUp(self):
        self.client=TestClient(api)
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        db=patch.object(app,'DB',Path(tmp.name)/'test.sqlite')
        db.start()
        self.addCleanup(db.stop)

    def test_scores(self):
        self.assertAlmostEqual(app.f1('red red blue','red'),.5)
        self.assertEqual(app.f1('','blue'),0)

    def test_validation(self):
        for args in [dict(k=11),dict(cases=[['a','b','missing']]),dict(documents={})]:
            self.assertEqual(self.client.post('/runs',json={**app.SAMPLE,**args}).status_code,422)

    def test_demo_and_history(self):
        self.assertEqual(self.client.get('/runs').json(),[])
        response=self.client.post('/runs',json=app.SAMPLE).json()
        a,b=response['runs']
        self.assertAlmostEqual(a['recall'],9/12)
        self.assertAlmostEqual(b['recall'],11/12)
        self.assertEqual(self.client.get('/runs/1').json()['runs'],response['runs'])
        self.assertEqual(self.client.get('/runs/2').status_code,404)

    def test_missing(self):
        s=app.Suite(**{**app.SAMPLE,'cases':[['zzzzzz','money','refunds']]})
        for run in app.evaluate(s)['runs']:
            self.assertEqual(run['mrr'],0)
            self.assertEqual(run['f1'],0)

    @patch('engine.post')
    def test_models(self,post):
        def fake(path,**kwargs):
            if path=='/embeddings':
                return {'data':[dict(index=i,embedding=[1,0]) for i,_ in enumerate(kwargs['input'])]}
            return dict(choices=[dict(message=dict(content='2 days'))],usage={'total_tokens':12})
        post.side_effect=fake
        s=app.Suite(name='small',documents={'a':'Delivery within 2 days','b':'refunds'},
          cases=[['Delivery time','2 days','a']],model='chat',embedding='dense')
        for run in app.evaluate(s)['runs']:
            self.assertEqual(run['exact'],1)
            self.assertEqual(run['rows'][0]['usage'],12)

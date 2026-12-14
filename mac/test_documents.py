import unittest,base64
from unittest.mock import patch
from fastapi.testclient import TestClient
from app import app
from documents import review

class ImportTests(unittest.TestCase):
    client=TestClient(app)
    data=dict(filename='policy.txt',file=base64.b64encode(b'Returns expire after 30 days. Support is open on Mondays.').decode())

    def test_draft(self):
        body=self.client.post('/draft',json=self.data).json()
        self.assertEqual(len(body['cases']),2)
        self.assertEqual(body['cases'][0][1],'30 days')

    def test_bad_input(self):
        self.assertEqual(self.client.post('/draft',json=dict(self.data,file='')).status_code,422)

    def test_review(self):
        self.assertIn('numbers',review('24 hours',['12 hours'],1))
        self.assertEqual(review('12 hours',['12 hours'],1),'')

    @patch('engine.post')
    def test_model(self,post):
        def reply(content):
            return {'choices':[{'message':{'content':content}}]}
        post.return_value=reply('OK')
        self.assertTrue(self.client.post('/check-model',json={'model':'mock'}).json()['ready'])
        post.side_effect=[reply('{"question":"How long?","answer":"30 days"}'),reply('{"question":"When?","answer":"Friday"}')]
        data=self.client.post('/draft',json=dict(self.data,model='mock')).json()
        self.assertEqual(len(data['cases']),1)

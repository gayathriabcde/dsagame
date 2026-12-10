"""API contract checks for the endpoints the React frontend uses.

Run from the repository root (needs MongoDB and a seeded problem bank:
`python utils/seed_problems.py`):

    python -m unittest tests.api_contract_check -v

Named *_check.py because .gitignore excludes test_*.py files.
Creates students prefixed "apitest_" and removes everything they wrote.
"""
import unittest
import uuid

from app import app
from db import Database

CORRECT_PROB_1 = (
    "n=int(input());a=list(map(int,input().split()))\n"
    "t=sum(a);l=0;best=None;bi=0\n"
    "for i,x in enumerate(a):\n"
    "    r=t-l-x;d=abs(l-r)\n"
    "    if best is None or d<best: best=d;bi=i\n"
    "    l+=x\n"
    "print(bi)\n"
)
OFF_BY_ONE_PROB_1 = (
    "n=int(input());a=list(map(int,input().split()))\n"
    "for i in range(n+1):\n"
    "    x=a[i]\n"
    "print(0)\n"
)


class FrontendApiContract(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = app.test_client()
        cls.db = Database.get_db()
        if cls.db.problems.count_documents({}) == 0:
            raise unittest.SkipTest('Problem bank empty: run python utils/seed_problems.py')
        cls.student_id = f'apitest_{uuid.uuid4().hex[:10]}'

    @classmethod
    def tearDownClass(cls):
        query = {'student_id': {'$regex': '^apitest_'}}
        for name in ('students', 'student_skills', 'skill_history',
                     'performance_history', 'sequence_logs'):
            cls.db[name].delete_many(query)

    def test_cors_allows_vite_origin_only(self):
        ok = self.client.get('/api/problems', headers={'Origin': 'http://localhost:5173'})
        self.assertEqual(ok.headers.get('Access-Control-Allow-Origin'), 'http://localhost:5173')
        bad = self.client.get('/api/problems', headers={'Origin': 'http://evil.example'})
        self.assertIsNone(bad.headers.get('Access-Control-Allow-Origin'))

    def test_problem_list_and_detail(self):
        res = self.client.get('/api/problems')
        self.assertEqual(res.status_code, 200)
        problems = res.get_json()['problems']
        self.assertGreater(len(problems), 0)
        first = problems[0]
        for key in ('id', 'title', 'difficulty_label', 'skills', 'skill_ids'):
            self.assertIn(key, first)
        self.assertIn(first['difficulty_label'], ('Easy', 'Medium', 'Hard'))

        filtered = self.client.get('/api/problems?skill=graphs').get_json()['problems']
        self.assertTrue(all('graphs' in p['skill_ids'] for p in filtered))

        detail = self.client.get(f"/api/problems/{first['id']}")
        self.assertEqual(detail.status_code, 200)
        self.assertIn('examples', detail.get_json())
        self.assertEqual(self.client.get('/api/problems/nope').status_code, 404)

    def test_submission_flow_updates_mastery_and_stats(self):
        ensure = self.client.post('/students/ensure', json={'student_id': self.student_id})
        self.assertIn(ensure.status_code, (200, 201))
        again = self.client.post('/students/ensure', json={'student_id': self.student_id})
        self.assertEqual(again.status_code, 200)

        wrong = self.client.post('/api/submit', json={
            'student_id': self.student_id, 'problem_id': 'prob_1',
            'code': OFF_BY_ONE_PROB_1, 'attempts': 1})
        self.assertEqual(wrong.status_code, 200)
        body = wrong.get_json()
        self.assertFalse(body['submission_result']['passed'])
        self.assertIn('E001', body['error_analysis']['detected_errors'])
        self.assertTrue(body['error_analysis']['errors'][0]['description'])
        self.assertEqual(body['problem_skill_ids'], ['arrays'])
        # Tracebacks must be plain text (no ANSI colour codes).
        details = body['submission_result']['failures'][0].get('details', '')
        self.assertNotIn('\x1b[', details)

        right = self.client.post('/api/submit', json={
            'student_id': self.student_id, 'problem_id': 'prob_1',
            'code': CORRECT_PROB_1, 'attempts': 2})
        self.assertEqual(right.status_code, 200)
        body = right.get_json()
        self.assertTrue(body['submission_result']['passed'])
        change = body['learner_state']['mastery_update']['arrays']
        self.assertGreater(change['new'], change['old'])

        stats = self.client.get(f'/students/{self.student_id}/stats').get_json()
        self.assertEqual(stats['total_submissions'], 2)
        self.assertEqual(stats['problems_solved'], 1)
        self.assertEqual(stats['acceptance_rate'], 50)
        self.assertEqual(stats['error_patterns'][0]['error_id'], 'E001')

    def test_submit_auto_enrolls_unknown_student(self):
        sid = f'apitest_{uuid.uuid4().hex[:10]}'
        res = self.client.post('/api/submit', json={
            'student_id': sid, 'problem_id': 'prob_1', 'code': CORRECT_PROB_1})
        self.assertEqual(res.status_code, 200)

    def test_submit_rejects_invalid_input(self):
        cases = [
            ('not json', 400),
            ({}, 400),
            ({'student_id': 'apitest_x', 'problem_id': 'prob_1', 'code': '   '}, 400),
            ({'student_id': 'apitest_x', 'problem_id': 'prob_1', 'code': 'print(1)', 'attempts': 0}, 400),
            ({'student_id': 'apitest_x', 'problem_id': 'prob_1', 'code': 'print(1)', 'attempts': True}, 400),
            ({'student_id': 5, 'problem_id': 'prob_1', 'code': 'print(1)'}, 400),
            ({'student_id': 'apitest_x', 'problem_id': 'nope', 'code': 'print(1)'}, 404),
        ]
        for body, expected in cases:
            with self.subTest(body=body):
                if isinstance(body, str):
                    res = self.client.post('/api/submit', data=body, content_type='text/plain')
                else:
                    res = self.client.post('/api/submit', json=body)
                self.assertEqual(res.status_code, expected)
                self.assertIn('error', res.get_json())

    def test_stats_unknown_student_is_404(self):
        self.assertEqual(self.client.get('/students/apitest_nobody/stats').status_code, 404)


if __name__ == '__main__':
    unittest.main()

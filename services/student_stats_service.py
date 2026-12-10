"""Aggregated learner statistics for the profile page.

Built from data the pipeline already records:
- performance_history (one row per submission, written by MasteryService)
- student_skills (current BKT mastery per skill)
- problems (titles / difficulty for solved problems)
"""
from datetime import datetime, timedelta
from db import Database
from error_taxonomy import ERROR_PATTERNS
from models.student_model import StudentModel
from routes.problem_routes import difficulty_label
from utils.skill_loader import SkillLoader

MASTERED_THRESHOLD = 0.7


def _streaks(timestamps):
    """Return (current_streak, longest_streak) in days from UTC timestamps."""
    days = sorted({ts.date() for ts in timestamps if isinstance(ts, datetime)})
    if not days:
        return 0, 0

    longest = run = 1
    for prev, cur in zip(days, days[1:]):
        run = run + 1 if cur - prev == timedelta(days=1) else 1
        longest = max(longest, run)

    today = datetime.utcnow().date()
    current = 0
    if days[-1] >= today - timedelta(days=1):
        current = 1
        for prev, cur in zip(reversed(days[:-1]), reversed(days[1:])):
            if cur - prev == timedelta(days=1):
                current += 1
            else:
                break
    return current, longest


class StudentStatsService:
    @staticmethod
    def get_stats(student_id, recent_limit=10):
        db = Database.get_db()
        student = StudentModel.get_student(student_id)
        if not student:
            return None

        history = list(db.performance_history.find({'student_id': student_id}).sort('timestamp', -1))
        problem_ids = {h.get('problem_id') for h in history}
        problems = {
            p['_id']: p for p in db.problems.find(
                {'_id': {'$in': list(problem_ids)}},
                {'title': 1, 'difficulty': 1}
            )
        }

        total = len(history)
        correct = sum(1 for h in history if h.get('correct'))
        solved_ids = {h.get('problem_id') for h in history if h.get('correct')}

        solved_by_difficulty = {'Easy': 0, 'Medium': 0, 'Hard': 0}
        for pid in solved_ids:
            label = difficulty_label(problems.get(pid, {}).get('difficulty'))
            solved_by_difficulty[label] += 1

        total_by_difficulty = {'Easy': 0, 'Medium': 0, 'Hard': 0}
        for p in db.problems.find({}, {'difficulty': 1}):
            total_by_difficulty[difficulty_label(p.get('difficulty'))] += 1

        error_counts = {}
        for h in history:
            error_id = h.get('error_type')
            if not error_id or error_id == 'none' or h.get('correct'):
                continue
            pattern = ERROR_PATTERNS.get(error_id)
            entry = error_counts.setdefault(error_id, {
                'error_id': error_id,
                # E000 is error_extractor's "unrecognised failure" fallback.
                'description': pattern.description if pattern else 'Failed tests (unclassified)',
                'category': pattern.category.value if pattern else 'logic',
                'count': 0,
            })
            entry['count'] += 1

        mastery = StudentModel.get_student_skills(student_id)
        skill_names = {s['id']: s['name'] for s in SkillLoader.load_skills()}
        skills = [
            {'skill_id': sid, 'name': skill_names.get(sid, sid), 'mastery': value}
            for sid, value in sorted(mastery.items(), key=lambda kv: -kv[1])
        ]

        current_streak, longest_streak = _streaks([h.get('timestamp') for h in history])

        recent = [
            {
                'problem_id': h.get('problem_id'),
                'title': problems.get(h.get('problem_id'), {}).get('title', h.get('problem_id')),
                'correct': bool(h.get('correct')),
                'timestamp': h['timestamp'].isoformat() + 'Z' if isinstance(h.get('timestamp'), datetime) else None,
            }
            for h in history[:recent_limit]
        ]

        return {
            'student_id': student_id,
            'created_at': student['created_at'].isoformat() + 'Z' if student.get('created_at') else None,
            'total_submissions': total,
            'correct_submissions': correct,
            'acceptance_rate': round(100 * correct / total) if total else 0,
            'problems_solved': len(solved_ids),
            'solved_by_difficulty': solved_by_difficulty,
            'total_by_difficulty': total_by_difficulty,
            'current_streak': current_streak,
            'longest_streak': longest_streak,
            'skills': skills,
            'skills_mastered': sum(1 for s in skills if s['mastery'] >= MASTERED_THRESHOLD),
            'total_skills': len(skills),
            'error_patterns': sorted(error_counts.values(), key=lambda e: -e['count']),
            'recent_activity': recent,
        }

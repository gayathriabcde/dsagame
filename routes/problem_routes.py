"""Problem bank API routes used by the frontend.

GET /api/problems            - List problems (optional ?skill=<skill_id>)
GET /api/problems/<id>       - Full problem statement for the solve page
"""
from flask import Blueprint, request, jsonify
from models.problem_model import ProblemModel
from utils.skill_mapper import get_problem_skill_ids

problem_bp = Blueprint('problems', __name__, url_prefix='/api/problems')


def difficulty_label(difficulty):
    """Map the numeric difficulty (0-1) used by KFF to Easy/Medium/Hard."""
    try:
        value = float(difficulty)
    except (TypeError, ValueError):
        return 'Medium'
    if value < 0.4:
        return 'Easy'
    if value < 0.7:
        return 'Medium'
    return 'Hard'


def _summary(problem):
    return {
        'id': str(problem['_id']),
        'title': problem.get('title', 'Untitled'),
        'description': problem.get('description', ''),
        'difficulty': problem.get('difficulty', 0.5),
        'difficulty_label': difficulty_label(problem.get('difficulty')),
        'primary_skill': problem.get('primary_skill'),
        'skills': problem.get('skills', []),
        'skill_ids': get_problem_skill_ids(problem),
    }


def _detail(problem):
    data = _summary(problem)
    data.update({
        'input_format': problem.get('input_format', ''),
        'output_format': problem.get('output_format', ''),
        'constraints': problem.get('constraints', ''),
        'examples': [
            {'input': str(tc.get('input', '')), 'output': str(tc.get('output', ''))}
            for tc in problem.get('test_cases', [])
        ],
        'language': 'python',
    })
    return data


@problem_bp.route('', methods=['GET'])
def list_problems():
    """List all problems, optionally filtered by a skills.json skill ID."""
    try:
        skill = request.args.get('skill')
        problems = [_summary(p) for p in ProblemModel.get_all_problems()]
        if skill:
            problems = [p for p in problems if skill in p['skill_ids']]
        return jsonify({'problems': problems, 'count': len(problems)}), 200
    except Exception as e:
        return jsonify({'error': f'Internal error: {str(e)}'}), 500


@problem_bp.route('/<problem_id>', methods=['GET'])
def get_problem(problem_id):
    """Get one problem by its ID (e.g. prob_1)."""
    try:
        problem = ProblemModel.get_problem_by_id(problem_id)
        if not problem:
            return jsonify({'error': f'Problem {problem_id} not found'}), 404
        return jsonify(_detail(problem)), 200
    except Exception as e:
        return jsonify({'error': f'Internal error: {str(e)}'}), 500

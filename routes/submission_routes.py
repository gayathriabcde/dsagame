from flask import Blueprint, request, jsonify
from services.submission_orchestrator import SubmissionOrchestrator

submission_bp = Blueprint('submission', __name__)


@submission_bp.route('/api/submit', methods=['POST'])
def handle_submission():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Request body must be a JSON object"}), 400

    student_id = data.get('student_id')
    problem_id = data.get('problem_id')
    code = data.get('code')
    attempts = data.get('attempts', 1)

    if not all([student_id, problem_id, code]):
        return jsonify({"error": "Missing required fields"}), 400

    if not all(isinstance(v, str) for v in (student_id, problem_id, code)):
        return jsonify({"error": "student_id, problem_id and code must be strings"}), 400

    if not code.strip():
        return jsonify({"error": "code must not be empty"}), 400

    if isinstance(attempts, bool) or not isinstance(attempts, int) or attempts < 1:
        return jsonify({"error": "attempts must be a positive integer"}), 400

    try:
        result = SubmissionOrchestrator.process_submission(student_id, problem_id, code, attempts)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Internal error: {str(e)}"}), 500

    if "error" in result:
        return jsonify(result), 404

    return jsonify(result), 200
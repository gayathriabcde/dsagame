from services.judge_service import JudgeService
from services.kff_sequencer import KFFSequencer
from services.learning_service import LearningService
from error_mining_interface import analyze_learner_submission
from models.problem_model import ProblemModel
from models.sequence_log_model import SequenceLogModel
from models.student_model import StudentModel
from utils.skill_mapper import get_problem_skill_ids
from pymongo.errors import DuplicateKeyError


class SubmissionOrchestrator:
    @staticmethod
    def process_submission(student_id: str, problem_id: str, code: str, attempts: int):
        # 1. Fetch Problem Data
        problem = ProblemModel.get_problem_by_id(problem_id)
        if not problem:
            return {"error": "Problem not found"}

        problem_skills = problem.get('skills', [])
        # Member 2 (BKT) only accepts skills.json IDs, not the free-form labels
        # stored on problems, so map them before updating mastery.
        problem_skill_ids = get_problem_skill_ids(problem)

        # Learners are enrolled on their first submission.
        if not StudentModel.get_student(student_id):
            try:
                StudentModel.create_student(student_id)
            except (ValueError, DuplicateKeyError):
                pass  # Created concurrently by another request.

        # 2. Execute Code (Judge)
        test_results = JudgeService.execute_code(code, problem.get('test_cases', []))
        is_correct = test_results['passed']

        # 3. Analyze Errors (Member 3)
        # Note: We pass the problem_skills so ErrorMining can map gaps correctly
        analysis = analyze_learner_submission(code, test_results, problem_skills)

        # Extract the primary error type for Member 2
        error_type = analysis['detected_errors'][0].error_id if analysis['detected_errors'] else "none"

        # 4. Update Learner State (Member 2)
        result_payload = {
            "correct": is_correct,
            "attempts": attempts,
            "solve_time": test_results['solve_time']
        }
        diagnosis_payload = {
            "skills": problem_skill_ids,
            "error_type": error_type,
        }

        # This synchronously updates BKT via Member 2's service
        m2_state = LearningService.process_learning_event(
            student_id, problem_id, result_payload, diagnosis_payload
        )

        # Calculate overall mastery for KFF from Member 2's updated data
        all_masteries = StudentModel.get_student_skills(student_id)
        overall_mastery = sum(all_masteries.values()) / max(len(all_masteries), 1)

        # 5. Adaptive Sequencing (Member 4 - KFF)
        sequencer = KFFSequencer()
        next_problem, flow_metrics = sequencer.get_next_problem(
            student_id=student_id,
            current_problem_id=problem_id,
            weak_skills=m2_state.get('weak_skills', []),
            bkt_mastery=overall_mastery
        )

        # 6. Log Sequence Decision for Member 6 Metrics
        if next_problem:
            SequenceLogModel.log_decision(
                student_id=student_id,
                prev_problem_id=problem_id,
                next_problem_id=str(next_problem['_id']),
                mastery=flow_metrics['mastery'],
                momentum=flow_metrics['momentum'],
                target_challenge=flow_metrics['target_challenge'],
                was_correct=is_correct
            )
            next_problem['_id'] = str(next_problem['_id'])

        return {
            "submission_result": test_results,
            "error_analysis": {
                "detected_errors": [e.error_id for e in analysis['detected_errors']],
                "severity": analysis.get('overall_severity'),
                # Human-readable details for the frontend (additive field).
                "errors": [
                    {
                        "error_id": e.error_id,
                        "description": e.pattern.description,
                        "category": e.pattern.category.value,
                        "confidence": e.confidence,
                        "context": e.context,
                        "line_number": e.line_number,
                    }
                    for e in analysis['detected_errors']
                ]
            },
            "problem_skill_ids": problem_skill_ids,
            "learner_state": m2_state,
            "next_problem": next_problem,
            "flow_metrics": flow_metrics
        }
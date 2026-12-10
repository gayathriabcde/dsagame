from db import Database

class ProblemModel:
    @staticmethod
    def get_candidate_problems(weak_skills: list, current_problem_id: str, target_challenge: float,
                               margin: float = 0.2):
        """
        Fetches only problems matching the student's weak skills and within the target difficulty range.
        """
        db = Database.get_db()

        # weak_skills are skills.json IDs (e.g. "arrays"); problems carry both
        # free-form labels in "skills" and mapped IDs in "skill_ids".
        skill_match = [
            {"skills": {"$in": weak_skills}},
            {"skill_ids": {"$in": weak_skills}}
        ]

        query = {
            "_id": {"$ne": str(current_problem_id)},
            "$or": skill_match,
            "difficulty": {
                "$gte": max(0.0, target_challenge - margin),
                "$lte": min(1.0, target_challenge + margin)
            }
        }

        candidates = list(db.problems.find(query))

        if not candidates:
            fallback_query = {
                "_id": {"$ne": str(current_problem_id)},
                "$or": skill_match
            }
            candidates = list(db.problems.find(fallback_query))

        if not candidates:
            final_query = {
                "_id": {"$ne": str(current_problem_id)},
                "difficulty": {
                    "$gte": max(0.0, target_challenge - margin),
                    "$lte": min(1.0, target_challenge + margin)
                }
            }
            candidates = list(db.problems.find(final_query))

        return candidates

    @staticmethod
    def get_problem_by_id(problem_id):
        db = Database.get_db()
        return db.problems.find_one({"_id": str(problem_id)})

    @staticmethod
    def get_all_problems():
        """All problems, ordered by their numeric seed index (prob_1, prob_2, ...)."""
        db = Database.get_db()

        def sort_key(problem):
            suffix = str(problem.get('_id', '')).rsplit('_', 1)[-1]
            return (0, int(suffix)) if suffix.isdigit() else (1, str(problem.get('_id')))

        return sorted(db.problems.find({}), key=sort_key)
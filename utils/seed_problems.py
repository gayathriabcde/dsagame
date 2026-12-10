import json
import os
import sys

# Ensure db.py can be imported from the root
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(ROOT_DIR)
from db import Database
from utils.skill_mapper import map_problem_skills


def seed_database(json_file_path=os.path.join(ROOT_DIR, "problems.json")):
    Database.initialize()
    db = Database.get_db()

    print("Clearing existing problem bank...")
    db.problems.delete_many({})

    try:
        with open(json_file_path, 'r', encoding='utf-8') as file:
            problems_data = json.load(file)
    except Exception as e:
        print(f"Error loading JSON: {e}")
        return

    formatted_problems = []
    # Flatten if it's a list of arrays
    if isinstance(problems_data, list) and isinstance(problems_data[0], list):
        problems_data = [item for sublist in problems_data for item in sublist]

    # Assign a guaranteed unique ID to every problem
    for index, prob in enumerate(problems_data):
        # Create a unique string ID like "prob_1", "prob_2", etc.
        prob['_id'] = f"prob_{index + 1}"

        # Remove the old overlapping problem_id so it doesn't cause confusion
        if 'problem_id' in prob:
            del prob['problem_id']

        # Store skills.json IDs alongside the free-form labels so BKT updates
        # and KFF weak-skill matching can use them directly.
        prob['skill_ids'] = map_problem_skills([prob.get('primary_skill')] + list(prob.get('skills', [])))

        formatted_problems.append(prob)

    if formatted_problems:
        result = db.problems.insert_many(formatted_problems)
        print(f"Successfully seeded {len(result.inserted_ids)} problems.")

        # Recreate the index for the KFF algorithm
        db.problems.create_index([("skills", 1), ("difficulty", 1)])
        db.problems.create_index([("skill_ids", 1), ("difficulty", 1)])
        print("Created index for skills and difficulty.")
    else:
        print("No problems found to insert.")


if __name__ == "__main__":
    seed_database()
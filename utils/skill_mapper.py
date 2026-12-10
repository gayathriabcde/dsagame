"""Map free-form problem skill labels (problems.json) to skill IDs (skills.json).

problems.json tags problems with descriptive labels such as "Prefix Sum" or
"Monotonic Stack", while the learner model (BKT / mastery) only tracks the
topic-level skill IDs defined in skills.json. This module bridges the two so a
submission can update mastery without failing skill validation.
"""
from utils.skill_loader import SkillLoader

# Ordered (keyword, skill_id) rules. The first rule whose keyword occurs in the
# lower-cased label wins, so more specific keywords come first.
_KEYWORD_RULES = [
    ('sliding window', 'sliding_window'),
    ('window', 'sliding_window'),
    ('binary search', 'binary_search'),
    ('lower bound', 'binary_search'),
    ('upper bound', 'binary_search'),
    ('floor search', 'binary_search'),
    ('two pointer', 'two_pointers'),
    ('dynamic programming', 'dynamic_programming'),
    (' dp', 'dynamic_programming'),
    ('memoization', 'dynamic_programming'),
    ('knapsack', 'dynamic_programming'),
    ('subsequence', 'dynamic_programming'),
    ('kadane', 'dynamic_programming'),
    ('shortest path', 'graphs'),
    ('grid', 'graphs'),
    ('level-order', 'graphs'),
    ('bfs', 'graphs'),
    ('dfs', 'graphs'),
    ('graph', 'graphs'),
    ('dijkstra', 'graphs'),
    ('flood fill', 'graphs'),
    ('topological', 'graphs'),
    ('hash', 'hashmaps'),
    ('frequency', 'hashmaps'),
    ('stack', 'stack_queue'),
    ('queue', 'stack_queue'),
    ('deque', 'stack_queue'),
    ('recursion', 'recursion'),
    ('backtracking', 'recursion'),
    ('divide and conquer', 'recursion'),
    ('combinatorics', 'recursion'),
    ('string', 'strings'),
    ('kmp', 'strings'),
    ('parsing', 'strings'),
    ('palindrome', 'strings'),
    ('manacher', 'strings'),
    ('substring', 'strings'),
    ('prefix', 'arrays'),
    ('suffix', 'arrays'),
    ('array', 'arrays'),
    ('greedy', 'arrays'),
    ('sorting', 'arrays'),
    ('segment tree', 'arrays'),
    ('fenwick', 'arrays'),
    ('binary indexed', 'arrays'),
    ('range quer', 'arrays'),
    ('optimization', 'arrays'),
]

DEFAULT_SKILL_ID = 'arrays'


def map_label_to_skill_id(label):
    """Return the skills.json ID for one problem skill label, or None."""
    if not isinstance(label, str) or not label.strip():
        return None

    valid_ids = SkillLoader.get_skill_ids()
    normalized = label.strip().lower()

    # Label may already be a valid skill ID (e.g. "binary_search").
    as_id = normalized.replace(' ', '_').replace('-', '_')
    if as_id in valid_ids:
        return as_id

    for keyword, skill_id in _KEYWORD_RULES:
        if keyword in normalized and skill_id in valid_ids:
            return skill_id
    return None


def map_problem_skills(labels):
    """Map a list of problem skill labels to unique, valid skill IDs.

    Order is preserved. Never returns an empty list: falls back to
    DEFAULT_SKILL_ID so mastery updates always have at least one skill.
    """
    skill_ids = []
    for label in labels or []:
        skill_id = map_label_to_skill_id(label)
        if skill_id and skill_id not in skill_ids:
            skill_ids.append(skill_id)
    return skill_ids or [DEFAULT_SKILL_ID]


def get_problem_skill_ids(problem):
    """Skill IDs for a problem document, using the stored field when present."""
    stored = problem.get('skill_ids')
    if isinstance(stored, list) and stored:
        return stored
    labels = list(problem.get('skills', []))
    if problem.get('primary_skill'):
        labels.insert(0, problem['primary_skill'])
    return map_problem_skills(labels)

// Typed wrappers for the DSA Game backend endpoints.
import { apiRequest } from './client';

export type DifficultyLabel = 'Easy' | 'Medium' | 'Hard';

export interface ProblemSummary {
  id: string;
  title: string;
  description: string;
  difficulty: number;
  difficulty_label: DifficultyLabel;
  primary_skill: string | null;
  skills: string[];
  skill_ids: string[];
}

export interface ProblemDetail extends ProblemSummary {
  input_format: string;
  output_format: string;
  constraints: string;
  examples: { input: string; output: string }[];
  language: 'python';
}

export interface TestFailure {
  test_case: string;
  message: string;
  expected?: string;
  actual?: string;
  details?: string;
}

export interface BackendError {
  error_id: string;
  description: string;
  category: string;
  confidence: number;
  context: string;
  line_number: number | null;
}

export interface SubmissionResponse {
  submission_result: {
    passed: boolean;
    passed_count: number;
    total_tests: number;
    failures: TestFailure[];
    solve_time: number;
  };
  error_analysis: {
    detected_errors: string[];
    severity: number;
    errors: BackendError[];
  };
  problem_skill_ids: string[];
  learner_state: {
    status: string;
    mastery_update: Record<string, { old: number; new: number }>;
    weak_skills: string[];
    learning_state: 'struggling' | 'learning' | 'mastered';
  };
  next_problem: { _id: string; title: string; difficulty: number } | null;
  flow_metrics: { mastery: number; momentum: number; target_challenge: number };
}

export interface StudentStats {
  student_id: string;
  created_at: string | null;
  total_submissions: number;
  correct_submissions: number;
  acceptance_rate: number;
  problems_solved: number;
  solved_by_difficulty: Record<DifficultyLabel, number>;
  total_by_difficulty: Record<DifficultyLabel, number>;
  current_streak: number;
  longest_streak: number;
  skills: { skill_id: string; name: string; mastery: number }[];
  skills_mastered: number;
  total_skills: number;
  error_patterns: { error_id: string; description: string; category: string; count: number }[];
  recent_activity: { problem_id: string; title: string; correct: boolean; timestamp: string | null }[];
}

// ---- Student identity -------------------------------------------------------
// There is no login system in the backend, so each browser gets a persistent
// anonymous learner ID. The backend enrolls it on first use.
const STUDENT_ID_KEY = 'codecraft-student-id';

function randomId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getStudentId(): string {
  let id = localStorage.getItem(STUDENT_ID_KEY);
  if (!id) {
    id = `learner_${randomId()}`;
    localStorage.setItem(STUDENT_ID_KEY, id);
  }
  return id;
}

let ensurePromise: Promise<void> | null = null;

export function ensureStudent(): Promise<void> {
  if (!ensurePromise) {
    ensurePromise = apiRequest('/students/ensure', {
      method: 'POST',
      body: JSON.stringify({ student_id: getStudentId() }),
    }).then(
      () => undefined,
      (error) => {
        ensurePromise = null; // allow retry after a failure
        throw error;
      },
    );
  }
  return ensurePromise;
}

// ---- Endpoints --------------------------------------------------------------
export async function fetchProblems(skill?: string): Promise<ProblemSummary[]> {
  const query = skill ? `?skill=${encodeURIComponent(skill)}` : '';
  const data = await apiRequest<{ problems: ProblemSummary[] }>(`/api/problems${query}`);
  return data.problems;
}

export function fetchProblem(problemId: string): Promise<ProblemDetail> {
  return apiRequest<ProblemDetail>(`/api/problems/${encodeURIComponent(problemId)}`);
}

export function submitSolution(problemId: string, code: string, attempts: number): Promise<SubmissionResponse> {
  return apiRequest<SubmissionResponse>('/api/submit', {
    method: 'POST',
    body: JSON.stringify({
      student_id: getStudentId(),
      problem_id: problemId,
      code,
      attempts: Math.max(1, Math.floor(attempts)),
    }),
  });
}

export async function fetchStudentStats(): Promise<StudentStats> {
  await ensureStudent();
  return apiRequest<StudentStats>(`/students/${encodeURIComponent(getStudentId())}/stats`);
}

// ---- Helpers ----------------------------------------------------------------
export const PYTHON_STARTER_CODE = `import sys


def main():
    data = sys.stdin.read().split()
    # Parse the input described in "Input Format" and print the answer.


if __name__ == "__main__":
    main()
`;

/** Human-readable result lines for each test case. */
export function describeTestResults(result: SubmissionResponse['submission_result']) {
  const failuresByName = new Map(result.failures.map((f) => [f.test_case, f]));
  const lines: { passed: boolean; message: string }[] = [];
  // The judge stops at the first timeout, so tests after that never ran.
  const testsRun = result.passed_count + result.failures.length;
  for (let i = 1; i <= result.total_tests; i++) {
    const name = `Test ${i}`;
    const failure = failuresByName.get(name);
    if (i > testsRun) {
      lines.push({ passed: false, message: `${name} NOT RUN (stopped after time limit)` });
    } else if (!failure) {
      lines.push({ passed: true, message: `${name} PASSED ✓` });
    } else if (failure.message === 'Wrong Answer') {
      lines.push({
        passed: false,
        message: `${name} FAILED: Wrong Answer — expected "${failure.expected}", got "${failure.actual}"`,
      });
    } else {
      const detail = failure.details ? `\n${failure.details.split('\n').slice(-1)[0]}` : '';
      lines.push({ passed: false, message: `${name} FAILED: ${failure.message}${detail}` });
    }
  }
  return lines;
}

/** Map frontend Learn topic IDs to backend skills.json IDs. */
export const TOPIC_TO_SKILL: Record<string, string | undefined> = {
  arrays: 'arrays',
  strings: 'strings',
  stacks: 'stack_queue',
  queues: 'stack_queue',
  graphs: 'graphs',
  'dynamic-programming': 'dynamic_programming',
  backtracking: 'recursion',
  greedy: 'arrays',
  // linked-lists and trees have no problems in the backend bank yet.
};

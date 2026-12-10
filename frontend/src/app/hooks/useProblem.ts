import { useEffect, useState } from 'react';
import { fetchProblem, type ProblemDetail } from '../api/dsa';
import { ApiError, errorMessage } from '../api/client';

/** Load one problem from the backend, with loading / not-found / error states. */
export function useProblem(problemId: string | undefined) {
  const [problem, setProblem] = useState<ProblemDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!problemId) {
      setIsLoading(false);
      setNotFound(true);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    setNotFound(false);
    setError(null);
    fetchProblem(problemId)
      .then(data => { if (!cancelled) setProblem(data); })
      .catch(err => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) setNotFound(true);
        else setError(errorMessage(err));
      })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [problemId, reloadKey]);

  return { problem, isLoading, notFound, error, reload: () => setReloadKey(k => k + 1) };
}

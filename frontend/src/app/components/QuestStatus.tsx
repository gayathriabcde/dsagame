import { Link } from 'react-router';

interface QuestStatusProps {
  isLoading: boolean;
  notFound: boolean;
  error: string | null;
  onRetry: () => void;
}

/** Loading / not-found / error screen shared by the problem pages. */
export function QuestStatus({ isLoading, notFound, error, onRetry }: QuestStatusProps) {
  if (isLoading) {
    return (
      <div className="min-h-screen py-12 text-center">
        <div className="text-6xl mb-4 animate-pulse">⛏️</div>
        <h1 className="text-2xl text-[#2E2E2E]" style={{ fontFamily: "'Press Start 2P', cursive" }}>
          Loading Quest...
        </h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 text-center">
      <div className="text-6xl mb-4">{notFound ? '❌' : '⚠️'}</div>
      <h1 className="text-2xl text-[#2E2E2E] mb-4" style={{ fontFamily: "'Press Start 2P', cursive" }}>
        {notFound ? 'Quest Not Found' : 'Could Not Load Quest'}
      </h1>
      {!notFound && error && (
        <p className="text-xl text-[#3E2723] mb-6" style={{ fontFamily: "'VT323', monospace" }}>
          {error}
        </p>
      )}
      <div className="flex gap-4 justify-center">
        {!notFound && (
          <button
            onClick={onRetry}
            className="bg-[#4CAF50] border-6 border-[#2E7D32] px-6 py-3 text-white pixel-shadow"
            style={{ fontFamily: "'Press Start 2P', cursive" }}
          >
            Retry
          </button>
        )}
        <Link to="/problems">
          <button className="bg-[#FF9800] border-6 border-[#E65100] px-6 py-3 text-white pixel-shadow" style={{ fontFamily: "'Press Start 2P', cursive" }}>
            ← Back to Quests
          </button>
        </Link>
      </div>
    </div>
  );
}

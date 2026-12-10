import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { fetchProblems, type ProblemSummary } from '../api/dsa';
import { errorMessage } from '../api/client';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Search } from 'lucide-react';

const formatSkillId = (id: string) =>
  id.split(/[_-]/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

export function Problems() {
  const [problems, setProblems] = useState<ProblemSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [topicFilter, setTopicFilter] = useState('All');

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);
    fetchProblems()
      .then(data => { if (!cancelled) setProblems(data); })
      .catch(error => { if (!cancelled) setLoadError(errorMessage(error)); })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [reloadKey]);

  const allTopics = Array.from(new Set(problems.flatMap(p => p.skill_ids))).sort();

  const filteredProblems = problems.filter(problem => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = problem.title.toLowerCase().includes(query) ||
                         problem.description.toLowerCase().includes(query);
    const matchesDifficulty = difficultyFilter === 'All' || problem.difficulty_label === difficultyFilter;
    const matchesTopic = topicFilter === 'All' || problem.skill_ids.includes(topicFilter);
    return matchesSearch && matchesDifficulty && matchesTopic;
  });

  const difficultyColors = {
    Easy: { bg: 'bg-[#4CAF50]', border: 'border-[#2E7D32]', icon: '🌱' },
    Medium: { bg: 'bg-[#FF9800]', border: 'border-[#E65100]', icon: '⚡' },
    Hard: { bg: 'bg-[#F44336]', border: 'border-[#C62828]', icon: '🔥' }
  };

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <div className="inline-block mb-6">
            <div className="w-20 h-20 gold-texture border-6 border-[#F57C00] pixel-shadow mx-auto flex items-center justify-center text-4xl">
              ⚔️
            </div>
          </div>
          
          <h1 className="text-3xl md:text-4xl text-[#2E2E2E] mb-4 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
            Coding Quests
          </h1>
          
          <p className="text-2xl text-[#3E2723]" style={{ fontFamily: "'VT323', monospace" }}>
            Sharpen your skills with challenges
          </p>
        </div>

        <div className="stone-texture border-6 border-[#424242] p-6 mb-8 pixel-shadow">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#5D4037]" />
              <Input
                placeholder="Search quests..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-[#D7CCC8] border-4 border-[#8D6E63] text-[#2E2E2E] placeholder:text-[#5D4037]"
                style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}
              />
            </div>
            
            <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
              <SelectTrigger className="bg-[#D7CCC8] border-4 border-[#8D6E63]" style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}>
                <SelectValue placeholder="Filter by difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Difficulties</SelectItem>
                <SelectItem value="Easy">🌱 Easy</SelectItem>
                <SelectItem value="Medium">⚡ Medium</SelectItem>
                <SelectItem value="Hard">🔥 Hard</SelectItem>
              </SelectContent>
            </Select>

            <Select value={topicFilter} onValueChange={setTopicFilter}>
              <SelectTrigger className="bg-[#D7CCC8] border-4 border-[#8D6E63]" style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}>
                <SelectValue placeholder="Filter by topic" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Topics</SelectItem>
                {allTopics.map(topic => (
                  <SelectItem key={topic} value={topic}>
                    {formatSkillId(topic)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-4">
          {isLoading ? (
            <div className="wood-texture border-6 border-[#5D4037] p-12 text-center pixel-shadow">
              <div className="text-6xl mb-4 animate-pulse">⛏️</div>
              <p className="text-white text-xl" style={{ fontFamily: "'VT323', monospace" }}>
                Loading quests...
              </p>
            </div>
          ) : loadError ? (
            <div className="bg-[#F44336] border-6 border-[#C62828] p-12 text-center pixel-shadow">
              <div className="text-6xl mb-4">⚠️</div>
              <p className="text-white text-xl mb-6" style={{ fontFamily: "'VT323', monospace" }}>
                {loadError}
              </p>
              <button
                onClick={() => setReloadKey(k => k + 1)}
                className="bg-[#FFD700] border-4 border-black px-6 py-3 text-[#2E2E2E] pixel-shadow hover:bg-[#FFF59D]"
                style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '12px' }}
              >
                Retry
              </button>
            </div>
          ) : filteredProblems.length === 0 ? (
            <div className="wood-texture border-6 border-[#5D4037] p-12 text-center pixel-shadow">
              <div className="text-6xl mb-4">❌</div>
              <p className="text-white text-xl" style={{ fontFamily: "'VT323', monospace" }}>
                No quests found. Try different filters!
              </p>
            </div>
          ) : (
            filteredProblems.map((problem) => {
              const difficulty = difficultyColors[problem.difficulty_label];
              return (
                <div key={problem.id} className="wood-texture border-6 border-[#5D4037] p-6 pixel-shadow hover:pixel-shadow-lg transition-all hover:-translate-y-1">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-xl text-white pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                          {problem.title}
                        </h3>
                        <div className={`${difficulty.bg} border-3 ${difficulty.border} px-3 py-1 flex items-center gap-2`}>
                          <span className="text-lg">{difficulty.icon}</span>
                          <span className="text-white" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '10px' }}>
                            {problem.difficulty_label}
                          </span>
                        </div>
                      </div>
                      <p className="text-[#D7CCC8] text-lg line-clamp-2" style={{ fontFamily: "'VT323', monospace" }}>
                        {problem.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3 justify-between items-center">
                    <div className="flex flex-wrap gap-2 flex-1">
                      {problem.skills.slice(0, 4).map((topic, idx) => (
                        <div key={idx} className="bg-[#5D4037] border-2 border-[#3E2723] px-3 py-1">
                          <span className="text-white text-sm" style={{ fontFamily: "'VT323', monospace" }}>
                            {topic}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Link to={`/problems/${problem.id}`}>
                        <button className="bg-[#4CAF50] border-3 border-[#2E7D32] px-4 py-2 text-white pixel-shadow hover:bg-[#66BB6A] whitespace-nowrap" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '10px' }}>
                          Solve
                        </button>
                      </Link>
                      <Link to={`/problems/${problem.id}/game`}>
                        <button className="bg-[#9C27B0] border-3 border-[#6A1B9A] px-4 py-2 text-white pixel-shadow hover:bg-[#BA68C8] whitespace-nowrap" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '10px' }}>
                          🎮 Game
                        </button>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
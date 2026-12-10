import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { fetchStudentStats, type StudentStats } from '../api/dsa';
import { errorMessage } from '../api/client';
import { ErrorAnalyzer, type MistakePattern } from '../utils/errorAnalyzer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { User, Trophy, Code2, TrendingUp, Calendar, Target, AlertCircle } from 'lucide-react';

function timeAgo(iso: string | null): string {
  if (!iso) return '';
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export function Profile() {
  const [stats, setStats] = useState<StudentStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);
    fetchStudentStats()
      .then(data => { if (!cancelled) setStats(data); })
      .catch(err => { if (!cancelled) setLoadError(errorMessage(err)); })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [reloadKey]);

  if (isLoading || loadError || !stats) {
    return (
      <div className="min-h-screen py-12 text-center">
        <div className="text-6xl mb-4">{isLoading ? '⛏️' : '⚠️'}</div>
        <h1 className="text-2xl text-[#2E2E2E] mb-4" style={{ fontFamily: "'Press Start 2P', cursive" }}>
          {isLoading ? 'Loading Profile...' : 'Could Not Load Profile'}
        </h1>
        {!isLoading && (
          <>
            <p className="text-xl text-[#3E2723] mb-6" style={{ fontFamily: "'VT323', monospace" }}>{loadError}</p>
            <button
              onClick={() => setReloadKey(k => k + 1)}
              className="bg-[#4CAF50] border-6 border-[#2E7D32] px-6 py-3 text-white pixel-shadow"
              style={{ fontFamily: "'Press Start 2P', cursive" }}
            >
              Retry
            </button>
          </>
        )}
      </div>
    );
  }

  // Server-side error history, enriched with locally recorded examples.
  const localPatterns = ErrorAnalyzer.getMistakePatterns();
  const mistakePatterns: MistakePattern[] = stats.error_patterns.map(pattern => ({
    category: pattern.description,
    count: pattern.count,
    examples: localPatterns.find(local => local.category === pattern.description)?.examples ?? [pattern.category],
  }));
  const totalMistakes = mistakePatterns.reduce((sum, p) => sum + p.count, 0);

  const avgMastery = stats.skills.length
    ? stats.skills.reduce((sum, s) => sum + s.mastery, 0) / stats.skills.length
    : 0;
  // Same thresholds as LearningService._compute_learning_state in the backend.
  const level = avgMastery < 0.4 ? 'BEGINNER' : avgMastery <= 0.7 ? 'INTERMEDIATE' : 'ADVANCED';

  const userStats = {
    name: 'Code Crafter',
    joinDate: stats.created_at
      ? new Date(stats.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
      : '—',
    problemsSolved: stats.problems_solved,
    easyCompleted: stats.solved_by_difficulty.Easy,
    mediumCompleted: stats.solved_by_difficulty.Medium,
    hardCompleted: stats.solved_by_difficulty.Hard,
    easyTotal: stats.total_by_difficulty.Easy,
    mediumTotal: stats.total_by_difficulty.Medium,
    hardTotal: stats.total_by_difficulty.Hard,
    totalSubmissions: stats.total_submissions,
    acceptanceRate: stats.acceptance_rate,
    currentStreak: stats.current_streak,
    longestStreak: stats.longest_streak,
    topicsLearned: stats.skills_mastered,
    totalTopics: stats.total_skills,
  };

  const pct = (value: number, total: number) => (total > 0 ? (value / total) * 100 : 0);

  const getImprovementTips = () => {
    if (mistakePatterns.length === 0) {
      return ['Keep solving to find improvement areas!'];
    }
    
    return mistakePatterns.slice(0, 3).map(pattern => 
      `Master ${pattern.category} - ${pattern.count} mistakes found`
    );
  };

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <div className="diamond-texture border-8 border-[#0097A7] p-8 mb-8 pixel-shadow-lg">
          <div className="flex items-start justify-between flex-wrap gap-6">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-white border-6 border-black flex items-center justify-center pixel-shadow">
                <User className="w-12 h-12 text-[#00BCD4]" />
              </div>
              <div>
                <h1 className="text-3xl text-white mb-3 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                  {userStats.name}
                </h1>
                <div className="flex items-center gap-4 text-white flex-wrap" style={{ fontFamily: "'VT323', monospace", fontSize: '20px' }}>
                  <div className="flex items-center gap-2 bg-[#0097A7] border-2 border-black px-3 py-1">
                    <Calendar className="w-4 h-4" />
                    <span>Joined {userStats.joinDate}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-[#0097A7] border-2 border-black px-3 py-1">
                    <Trophy className="w-4 h-4" />
                    <span>{userStats.problemsSolved} Solved</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="text-center bg-[#FFD700] border-6 border-black p-6 pixel-shadow">
              <div className="text-5xl font-bold text-[#2E2E2E] mb-2" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                {userStats.currentStreak}
              </div>
              <div className="text-[#3E2723] text-lg" style={{ fontFamily: "'VT323', monospace" }}>
                Day Streak 🔥
              </div>
            </div>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-stone-texture border-6 border-[#424242] p-2 pixel-shadow">
            <TabsTrigger 
              value="overview" 
              className="data-[state=active]:bg-[#4CAF50] data-[state=active]:border-4 data-[state=active]:border-[#2E7D32]"
              style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '12px' }}
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="mistakes"
              className="data-[state=active]:bg-[#F44336] data-[state=active]:border-4 data-[state=active]:border-[#C62828]"
              style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '12px' }}
            >
              Mistakes
            </TabsTrigger>
            <TabsTrigger 
              value="progress"
              className="data-[state=active]:bg-[#FF9800] data-[state=active]:border-4 data-[state=active]:border-[#E65100]"
              style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '12px' }}
            >
              Progress
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-[#3b82f6] border-6 border-[#1e40af] p-6 pixel-shadow">
                <Code2 className="w-10 h-10 text-white mb-3" />
                <div className="text-4xl font-bold text-white mb-2" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                  {userStats.totalSubmissions}
                </div>
                <div className="text-white text-lg" style={{ fontFamily: "'VT323', monospace" }}>
                  Submissions
                </div>
              </div>

              <div className="bg-[#22c55e] border-6 border-[#15803d] p-6 pixel-shadow">
                <TrendingUp className="w-10 h-10 text-white mb-3" />
                <div className="text-4xl font-bold text-white mb-2" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                  {userStats.acceptanceRate}%
                </div>
                <div className="text-white text-lg" style={{ fontFamily: "'VT323', monospace" }}>
                  Success Rate
                </div>
              </div>

              <div className="gold-texture border-6 border-[#F57C00] p-6 pixel-shadow">
                <Trophy className="w-10 h-10 text-white mb-3" />
                <div className="text-4xl font-bold text-white mb-2" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                  {userStats.longestStreak}
                </div>
                <div className="text-white text-lg" style={{ fontFamily: "'VT323', monospace" }}>
                  Best Streak
                </div>
              </div>
            </div>

            <div className="wood-texture border-6 border-[#5D4037] p-6 pixel-shadow">
              <h3 className="text-2xl text-white mb-6 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                Quests Solved
              </h3>
              
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-3 text-white" style={{ fontFamily: "'VT323', monospace", fontSize: '20px' }}>
                    <span>🌱 Easy</span>
                    <span>{userStats.easyCompleted} / {userStats.easyTotal}</span>
                  </div>
                  <div className="h-8 bg-[#5D4037] border-4 border-black overflow-hidden">
                    <div
                      className="h-full bg-[#4CAF50] border-r-4 border-black"
                      style={{ width: `${pct(userStats.easyCompleted, userStats.easyTotal)}%` }}
                    />
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between mb-3 text-white" style={{ fontFamily: "'VT323', monospace", fontSize: '20px' }}>
                    <span>⚡ Medium</span>
                    <span>{userStats.mediumCompleted} / {userStats.mediumTotal}</span>
                  </div>
                  <div className="h-8 bg-[#5D4037] border-4 border-black overflow-hidden">
                    <div
                      className="h-full bg-[#FF9800] border-r-4 border-black"
                      style={{ width: `${pct(userStats.mediumCompleted, userStats.mediumTotal)}%` }}
                    />
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between mb-3 text-white" style={{ fontFamily: "'VT323', monospace", fontSize: '20px' }}>
                    <span>🔥 Hard</span>
                    <span>{userStats.hardCompleted} / {userStats.hardTotal}</span>
                  </div>
                  <div className="h-8 bg-[#5D4037] border-4 border-black overflow-hidden">
                    <div
                      className="h-full bg-[#F44336] border-r-4 border-black"
                      style={{ width: `${pct(userStats.hardCompleted, userStats.hardTotal)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#9C27B0] border-6 border-[#6A1B9A] p-6 pixel-shadow">
              <Target className="w-10 h-10 text-white mb-4" />
              <h3 className="text-xl text-white mb-4 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                Improvement Tips
              </h3>
              <ul className="space-y-3">
                {getImprovementTips().map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-3 bg-[#7B1FA2] border-4 border-black p-3">
                    <div className="w-8 h-8 bg-[#FFD700] border-2 border-black flex items-center justify-center flex-shrink-0">
                      <span className="text-sm" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                        {idx + 1}
                      </span>
                    </div>
                    <span className="text-white" style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}>
                      {tip}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </TabsContent>

          {/* Mistakes Tab */}
          <TabsContent value="mistakes" className="space-y-6">
            <div className="stone-texture border-6 border-[#424242] p-6 pixel-shadow">
              <AlertCircle className="w-12 h-12 text-white mb-4" />
              <h3 className="text-2xl text-white mb-6 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                Error Analysis
              </h3>
              
              {mistakePatterns.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">✨</div>
                  <p className="text-white text-xl" style={{ fontFamily: "'VT323', monospace" }}>
                    No mistakes yet! Start solving!
                  </p>
                </div>
              ) : (
                <>
                  <div className="mb-6 bg-[#F44336] border-6 border-[#C62828] p-6 pixel-shadow">
                    <div className="text-white mb-2" style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}>
                      Total Mistakes
                    </div>
                    <div className="text-5xl font-bold text-white" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                      {totalMistakes}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {mistakePatterns.map((pattern, idx) => (
                      <div key={idx} className="wood-texture border-6 border-[#5D4037] p-6 pixel-shadow">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-white text-lg" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                            {pattern.category}
                          </h4>
                          <div className="bg-[#F44336] border-4 border-black px-4 py-2">
                            <span className="text-white" style={{ fontFamily: "'VT323', monospace", fontSize: '20px' }}>
                              {pattern.count}x
                            </span>
                          </div>
                        </div>
                        
                        <div className="mb-4 h-6 bg-[#5D4037] border-4 border-black overflow-hidden">
                          <div 
                            className="h-full bg-[#F44336]"
                            style={{ width: `${(pattern.count / totalMistakes) * 100}%` }}
                          />
                        </div>

                        <div className="bg-[#D7CCC8] border-4 border-black p-4">
                          <div className="text-sm font-bold text-[#2E2E2E] mb-2" style={{ fontFamily: "'VT323', monospace" }}>
                            Examples:
                          </div>
                          <ul className="space-y-2">
                            {pattern.examples.map((example, exIdx) => (
                              <li key={exIdx} className="flex items-start gap-2 text-[#3E2723]" style={{ fontFamily: "'VT323', monospace" }}>
                                <span className="text-[#F44336] mt-1">•</span>
                                <span>{example}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-[#9C27B0] border-6 border-[#6A1B9A] p-6 pixel-shadow mt-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-[#FFD700] border-4 border-black flex items-center justify-center flex-shrink-0 text-2xl">
                        🎮
                      </div>
                      <div>
                        <div className="text-white text-lg mb-2" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                          Play MineCode!
                        </div>
                        <p className="text-[#E1BEE7] mb-4" style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}>
                          Practice these concepts in our game!
                        </p>
                        <Link to="/minecode">
                          <button className="bg-[#FFD700] border-4 border-black px-6 py-3 text-[#2E2E2E] pixel-shadow hover:bg-[#FFF59D]" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                            Play Now →
                          </button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="wood-texture border-6 border-[#5D4037] p-6 pixel-shadow">
                <h3 className="text-xl text-white mb-4 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                  Topics Mastered
                </h3>
                <div className="text-4xl font-bold text-white mb-4" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                  {userStats.topicsLearned} / {userStats.totalTopics}
                </div>
                <div className="h-8 bg-[#5D4037] border-4 border-black overflow-hidden">
                  <div
                    className="h-full bg-[#4CAF50]"
                    style={{ width: `${pct(userStats.topicsLearned, userStats.totalTopics)}%` }}
                  />
                </div>
                <div className="mt-4 space-y-2">
                  {stats.skills.map(skill => (
                    <div key={skill.skill_id}>
                      <div className="flex justify-between text-white" style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}>
                        <span>{skill.name}</span>
                        <span>{Math.round(skill.mastery * 100)}%</span>
                      </div>
                      <div className="h-3 bg-[#5D4037] border-2 border-black overflow-hidden">
                        <div className="h-full bg-[#8BC34A]" style={{ width: `${skill.mastery * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="gold-texture border-6 border-[#F57C00] p-6 pixel-shadow">
                <h3 className="text-xl text-white mb-4 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                  Overall Progress
                </h3>
                <div className="space-y-4">
                  <div>
                    <div className="text-white mb-1" style={{ fontFamily: "'VT323', monospace" }}>
                      Quests Solved
                    </div>
                    <div className="text-3xl font-bold text-white" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                      {userStats.problemsSolved}
                    </div>
                  </div>
                  <div className="bg-[#F57C00] border-4 border-black px-4 py-2">
                    <span className="text-white" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '12px' }}>
                      Level: {level}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="stone-texture border-6 border-[#424242] p-6 pixel-shadow">
              <h3 className="text-xl text-white mb-6 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                Recent Activity
              </h3>
              <div className="space-y-3">
                {stats.recent_activity.length === 0 && (
                  <div className="text-white" style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}>
                    No activity yet. <Link to="/problems" className="underline">Solve a quest!</Link>
                  </div>
                )}
                {stats.recent_activity.map(item => ({
                  action: `${item.correct ? 'Solved' : 'Tried'} ${item.title}`,
                  time: timeAgo(item.timestamp),
                  type: item.correct ? 'success' : 'pending',
                })).map((activity, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-[#616161] border-4 border-black p-3">
                    <div className={`w-4 h-4 ${
                      activity.type === 'success' ? 'bg-[#4CAF50]' :
                      activity.type === 'game' ? 'bg-[#9C27B0]' :
                      'bg-[#FF9800]'
                    } border-2 border-black`} />
                    <div className="flex-1 text-white" style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}>
                      {activity.action}
                    </div>
                    <div className="text-[#D3D3D3]" style={{ fontFamily: "'VT323', monospace" }}>
                      {activity.time}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { BookOpen, Code2, Gamepad2, Trophy, TrendingUp, Users, Sword, Pickaxe, Hammer } from 'lucide-react';
import { fetchProblems, fetchStudentStats } from '../api/dsa';

export function Home() {
  const [problemCount, setProblemCount] = useState<number | null>(null);
  const [successRate, setSuccessRate] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    // Live numbers from the backend; the tiles show "—" if it is unreachable.
    fetchProblems()
      .then(problems => { if (!cancelled) setProblemCount(problems.length); })
      .catch(() => {});
    fetchStudentStats()
      .then(stats => { if (!cancelled && stats.total_submissions > 0) setSuccessRate(stats.acceptance_rate); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const stats = [
    { label: 'DSA Topics', value: '10+', icon: BookOpen, color: 'bg-[#4CAF50] border-[#2E7D32]' },
    { label: 'Problems', value: problemCount === null ? '—' : String(problemCount), icon: Code2, color: 'bg-[#FF9800] border-[#E65100]' },
    { label: 'Languages', value: '6', icon: Users, color: 'bg-[#9C27B0] border-[#6A1B9A]' },
    { label: 'Your Success', value: successRate === null ? '—' : `${successRate}%`, icon: TrendingUp, color: 'bg-[#00BCD4] border-[#0097A7]' }
  ];

  const features = [
    {
      title: 'Learn DSA',
      description: 'Master data structures with tutorials in multiple languages',
      icon: BookOpen,
      link: '/learn',
      color: 'bg-[#4CAF50]',
      border: 'border-[#2E7D32]',
      blockIcon: '📚'
    },
    {
      title: 'Solve Problems',
      description: 'Practice with curated problems from easy to hard',
      icon: Trophy,
      link: '/problems',
      color: 'bg-[#FF9800]',
      border: 'border-[#E65100]',
      blockIcon: '⚔️'
    },
    {
      title: 'MineCode Game',
      description: 'Learn from mistakes with Minecraft-inspired gameplay',
      icon: Gamepad2,
      link: '/minecode',
      color: 'bg-[#9C27B0]',
      border: 'border-[#6A1B9A]',
      blockIcon: '🎮'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="sky-gradient border-b-8 border-[#558B2F]">
          {/* Pixelated clouds */}
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-20 left-20 w-32 h-16 bg-white" style={{ clipPath: 'polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)' }}></div>
            <div className="absolute top-40 right-32 w-40 h-20 bg-white" style={{ clipPath: 'polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)' }}></div>
          </div>
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="text-center">
              <div className="inline-block mb-8">
                <div className="w-24 h-24 bg-[#8B4513] border-8 border-[#654321] pixel-shadow-lg mx-auto mb-4">
                  <div className="w-full h-full flex items-center justify-center text-5xl">
                    ⛏️
                  </div>
                </div>
              </div>
              
              <h1 className="text-4xl md:text-5xl mb-6 pixel-text-shadow text-white" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                Master Coding
                <br />
                <span className="text-[#FFD700]">Craft Your Skills</span>
              </h1>
              
              <p className="text-2xl md:text-3xl mb-8 text-white" style={{ fontFamily: "'VT323', monospace" }}>
                Learn • Build • Conquer
              </p>
              
              <div className="flex gap-4 justify-center flex-wrap">
                <Link to="/learn">
                  <button className="bg-[#4CAF50] border-8 border-[#2E7D32] px-8 py-4 text-white text-xl pixel-shadow hover:bg-[#66BB6A] transition-all hover:scale-105" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                    Start Quest
                  </button>
                </Link>
                <Link to="/minecode">
                  <button className="bg-[#9C27B0] border-8 border-[#6A1B9A] px-8 py-4 text-white text-xl pixel-shadow hover:bg-[#BA68C8] transition-all hover:scale-105" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                    Play Game
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="wood-texture border-b-8 border-[#5D4037]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className={`${stat.color} border-6 border-black p-6 text-center pixel-shadow`}>
                  <Icon className="w-12 h-12 mx-auto mb-3 text-white" />
                  <div className="text-4xl font-bold text-white mb-2" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                    {stat.value}
                  </div>
                  <div className="text-white text-lg" style={{ fontFamily: "'VT323', monospace" }}>
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="grass-texture py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl text-[#2E2E2E] mb-4 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
              Choose Your Path
            </h2>
            <p className="text-2xl text-[#3E2723]" style={{ fontFamily: "'VT323', monospace" }}>
              Everything you need to become a master coder
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="group">
                  <div className={`${feature.color} border-8 ${feature.border} p-8 pixel-shadow hover:pixel-shadow-lg transition-all hover:-translate-y-2`}>
                    <div className="text-center mb-6">
                      <div className="w-20 h-20 bg-white border-4 border-black mx-auto mb-4 flex items-center justify-center text-4xl">
                        {feature.blockIcon}
                      </div>
                      <h3 className="text-2xl text-white mb-3 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                        {feature.title}
                      </h3>
                      <p className="text-white text-xl" style={{ fontFamily: "'VT323', monospace" }}>
                        {feature.description}
                      </p>
                    </div>
                    <Link to={feature.link}>
                      <button className="w-full bg-white border-4 border-black px-6 py-3 text-[#2E2E2E] hover:bg-[#FFD700] transition-all pixel-shadow" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '14px' }}>
                        Enter →
                      </button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MineCode Highlight */}
      <div className="relative overflow-hidden border-y-8 border-[#6A1B9A]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#9C27B0] to-[#6A1B9A]"></div>
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 20px, rgba(0,0,0,0.3) 20px, rgba(0,0,0,0.3) 40px),
                           repeating-linear-gradient(90deg, transparent, transparent 20px, rgba(0,0,0,0.3) 20px, rgba(0,0,0,0.3) 40px)`
        }}></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-block mb-6">
                <div className="w-16 h-16 bg-[#FFD700] border-4 border-black pixel-shadow flex items-center justify-center text-3xl">
                  🎮
                </div>
              </div>
              
              <h2 className="text-3xl md:text-4xl text-white mb-6 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                Learn From
                <br />
                Your Mistakes
              </h2>
              
              <p className="text-xl text-[#E1BEE7] mb-6" style={{ fontFamily: "'VT323', monospace" }}>
                Our AI analyzes your code errors and creates fun questions in a blocky world. 
                Turn bugs into features!
              </p>
              
              <ul className="space-y-4 mb-8">
                {[
                  'Auto-analyzes coding mistakes',
                  'Personalized questions',
                  'Block-building gameplay'
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-[#FFD700] border-2 border-black flex items-center justify-center flex-shrink-0">
                      <span className="text-lg">✓</span>
                    </div>
                    <span className="text-white text-xl" style={{ fontFamily: "'VT323', monospace" }}>
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
              
              <Link to="/minecode">
                <button className="bg-[#FFD700] border-6 border-black px-8 py-4 text-[#2E2E2E] text-xl pixel-shadow hover:bg-[#FFF59D] transition-all hover:scale-105" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                  Play Now →
                </button>
              </Link>
            </div>
            
            <div className="bg-[#6A1B9A] border-8 border-black p-8 pixel-shadow-lg">
              <div className="aspect-video sky-gradient border-4 border-black flex items-center justify-center relative overflow-hidden">
                {/* Minecraft-style game preview */}
                <div className="absolute bottom-0 left-0 right-0">
                  <div className="flex">
                    {[...Array(8)].map((_, i) => (
                      <div key={i} className="flex-1 h-16 bg-[#8B4513] border-2 border-[#654321]"></div>
                    ))}
                  </div>
                  <div className="flex">
                    {[...Array(8)].map((_, i) => (
                      <div key={i} className="flex-1 h-16 grass-texture border-2 border-[#558B2F]"></div>
                    ))}
                  </div>
                </div>
                <div className="relative z-10 text-7xl animate-bounce">
                  🎮
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="stone-texture border-t-8 border-[#424242]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <div className="inline-block mb-6">
            <div className="w-20 h-20 diamond-texture border-4 border-black pixel-shadow mx-auto flex items-center justify-center text-4xl">
              💎
            </div>
          </div>
          
          <h2 className="text-3xl md:text-4xl text-white mb-4 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
            Ready To Start?
          </h2>
          
          <p className="text-white text-2xl mb-8" style={{ fontFamily: "'VT323', monospace" }}>
            Join thousands of crafters improving their code
          </p>
          
          <Link to="/learn">
            <button className="bg-[#4CAF50] border-8 border-[#2E7D32] px-10 py-5 text-white text-2xl pixel-shadow hover:bg-[#66BB6A] transition-all hover:scale-105" style={{ fontFamily: "'Press Start 2P', cursive" }}>
              Begin ⛏️
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

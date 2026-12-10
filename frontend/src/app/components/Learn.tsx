import { Link } from 'react-router';
import { dsaTopics } from '../data/dsaTopics';
import { Code2 } from 'lucide-react';

export function Learn() {
  const difficultyColors = {
    Beginner: { bg: 'bg-[#4CAF50]', border: 'border-[#2E7D32]', icon: '🌱' },
    Intermediate: { bg: 'bg-[#FF9800]', border: 'border-[#E65100]', icon: '⚡' },
    Advanced: { bg: 'bg-[#F44336]', border: 'border-[#C62828]', icon: '🔥' }
  };

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <div className="inline-block mb-6">
            <div className="w-20 h-20 bg-[#4CAF50] border-6 border-[#2E7D32] pixel-shadow mx-auto flex items-center justify-center text-4xl">
              📚
            </div>
          </div>
          
          <h1 className="text-3xl md:text-4xl text-[#2E2E2E] mb-4 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
            Learn DSA
          </h1>
          
          <p className="text-2xl text-[#3E2723]" style={{ fontFamily: "'VT323', monospace" }}>
            Master algorithms and data structures
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dsaTopics.map((topic) => {
            const difficulty = difficultyColors[topic.difficulty];
            return (
              <Link key={topic.id} to={`/learn/${topic.id}`}>
                <div className="wood-texture border-6 border-[#5D4037] p-6 pixel-shadow hover:pixel-shadow-lg transition-all hover:-translate-y-2 h-full">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-14 h-14 ${difficulty.bg} border-4 ${difficulty.border} flex items-center justify-center text-2xl`}>
                      {difficulty.icon}
                    </div>
                    <div className={`${difficulty.bg} border-3 ${difficulty.border} px-3 py-1`}>
                      <span className="text-white text-sm" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '10px' }}>
                        {topic.difficulty}
                      </span>
                    </div>
                  </div>
                  
                  <h3 className="text-xl text-white mb-3 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                    {topic.name}
                  </h3>
                  
                  <p className="text-[#D7CCC8] text-lg mb-4" style={{ fontFamily: "'VT323', monospace" }}>
                    {topic.description}
                  </p>
                  
                  <div className="mb-4">
                    <div className="text-sm text-[#BCAAA4] mb-2" style={{ fontFamily: "'VT323', monospace", fontSize: '16px' }}>
                      Key Concepts:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {topic.concepts.slice(0, 3).map((concept, idx) => (
                        <div key={idx} className="bg-[#5D4037] border-2 border-[#3E2723] px-2 py-1">
                          <span className="text-white text-xs" style={{ fontFamily: "'VT323', monospace" }}>
                            {concept}
                          </span>
                        </div>
                      ))}
                      {topic.concepts.length > 3 && (
                        <div className="bg-[#795548] border-2 border-[#4E342E] px-2 py-1">
                          <span className="text-white text-xs" style={{ fontFamily: "'VT323', monospace" }}>
                            +{topic.concepts.length - 3}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-[#D7CCC8]">
                    <Code2 className="w-4 h-4" />
                    <span className="text-sm" style={{ fontFamily: "'VT323', monospace" }}>
                      {topic.languages.length} languages
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

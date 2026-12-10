import { useState } from 'react';
import { useParams, Link } from 'react-router';
import { dsaTopics, topicContent } from '../data/dsaTopics';
import { ArrowLeft, BookOpen } from 'lucide-react';
import Editor from '@monaco-editor/react';

export function TopicDetail() {
  const { topicId } = useParams();
  const topic = dsaTopics.find(t => t.id === topicId);
  const content = topicContent[topicId || ''];
  const [selectedLanguage, setSelectedLanguage] = useState('JavaScript');

  if (!topic) {
    return (
      <div className="min-h-screen py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="text-6xl mb-4">❌</div>
          <h1 className="text-2xl text-[#2E2E2E] mb-6" style={{ fontFamily: "'Press Start 2P', cursive" }}>
            Topic Not Found
          </h1>
          <Link to="/learn">
            <button className="bg-[#4CAF50] border-6 border-[#2E7D32] px-6 py-3 text-white pixel-shadow" style={{ fontFamily: "'Press Start 2P', cursive" }}>
              ← Back
            </button>
          </Link>
        </div>
      </div>
    );
  }

  const difficultyColors = {
    Beginner: { bg: 'bg-[#4CAF50]', border: 'border-[#2E7D32]', icon: '🌱' },
    Intermediate: { bg: 'bg-[#FF9800]', border: 'border-[#E65100]', icon: '⚡' },
    Advanced: { bg: 'bg-[#F44336]', border: 'border-[#C62828]', icon: '🔥' }
  };

  const difficulty = difficultyColors[topic.difficulty];

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/learn" className="inline-flex items-center gap-2 mb-6">
          <button className="bg-[#8D6E63] border-4 border-[#5D4037] px-4 py-2 text-white pixel-shadow hover:bg-[#A1887F]" style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}>
            <ArrowLeft className="w-4 h-4 inline mr-2" />
            Back to Topics
          </button>
        </Link>

        <div className="mb-8 wood-texture border-6 border-[#5D4037] p-8 pixel-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl md:text-4xl text-white mb-3 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                {topic.name}
              </h1>
              <p className="text-xl text-[#D7CCC8]" style={{ fontFamily: "'VT323', monospace" }}>
                {topic.description}
              </p>
            </div>
            <div className={`${difficulty.bg} border-4 ${difficulty.border} px-4 py-2 flex items-center gap-2`}>
              <span className="text-2xl">{difficulty.icon}</span>
              <span className="text-white" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '12px' }}>
                {topic.difficulty}
              </span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-1">
            <div className="stone-texture border-6 border-[#424242] p-6 pixel-shadow">
              <h3 className="text-lg text-white mb-4 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                Key Topics
              </h3>
              <ul className="space-y-3">
                {topic.concepts.map((concept, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-[#616161] border-2 border-[#424242] p-2">
                    <div className="w-2 h-2 bg-[#FFD700] mt-2 flex-shrink-0" />
                    <span className="text-white" style={{ fontFamily: "'VT323', monospace", fontSize: '16px' }}>
                      {concept}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="wood-texture border-6 border-[#5D4037] pixel-shadow mb-6">
              <div className="border-b-4 border-[#5D4037] p-4 bg-[#6D4C41]">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <h2 className="text-white text-lg" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                    Choose Language
                  </h2>
                  <div className="flex gap-2 flex-wrap">
                    {topic.languages.map((lang) => (
                      <button
                        key={lang}
                        onClick={() => setSelectedLanguage(lang)}
                        className={`px-4 py-2 border-4 transition-all ${
                          selectedLanguage === lang
                            ? 'bg-[#FFD700] border-[#F57C00] pixel-pressed'
                            : 'bg-[#8D6E63] border-[#5D4037] pixel-shadow hover:bg-[#A1887F]'
                        }`}
                        style={{ fontFamily: "'VT323', monospace", fontSize: '16px' }}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {content && (
                <div className="p-6">
                  <div className="mb-8 bg-[#D7CCC8] border-4 border-[#8D6E63] p-6">
                    <div className="whitespace-pre-wrap text-[#2E2E2E]" style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}>
                      {content.theory}
                    </div>
                  </div>

                  <div className="border-t-4 border-[#5D4037] pt-6">
                    <h3 className="text-2xl text-white mb-4 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                      Code Examples
                    </h3>
                    
                    <div className="border-6 border-black overflow-hidden pixel-shadow">
                      <div className="bg-[#2E2E2E] text-white px-4 py-3 border-b-4 border-black flex items-center gap-3">
                        <div className="w-3 h-3 bg-[#F44336]" />
                        <div className="w-3 h-3 bg-[#FFB74D]" />
                        <div className="w-3 h-3 bg-[#4CAF50]" />
                        <span style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}>
                          {selectedLanguage}
                        </span>
                      </div>
                      <Editor
                        height="400px"
                        language={selectedLanguage.toLowerCase()}
                        value={content.examples[selectedLanguage] || `// ${selectedLanguage} examples coming soon...`}
                        theme="vs-dark"
                        options={{
                          readOnly: true,
                          minimap: { enabled: false },
                          fontSize: 14,
                          lineNumbers: 'on',
                          scrollBeyondLastLine: false,
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {!content && (
                <div className="p-12 text-center">
                  <BookOpen className="w-16 h-16 mx-auto mb-4 text-[#8D6E63]" />
                  <p className="text-[#8D6E63] text-xl" style={{ fontFamily: "'VT323', monospace" }}>
                    Content being crafted...
                  </p>
                </div>
              )}
            </div>

            <div className="gold-texture border-6 border-[#F57C00] p-6 pixel-shadow">
              <h3 className="text-2xl text-white mb-3 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                Ready to Practice?
              </h3>
              <p className="text-white text-lg mb-4" style={{ fontFamily: "'VT323', monospace" }}>
                Test your skills with {topic.name} problems!
              </p>
              <div className="flex gap-4 flex-wrap">
                <Link to={`/learn/${topicId}/game`}>
                  <button className="bg-[#9C27B0] border-4 border-[#6A1B9A] px-6 py-3 text-white pixel-shadow hover:bg-[#BA68C8]" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                    🎮 Play Game
                  </button>
                </Link>
                <Link to="/problems">
                  <button className="bg-white border-4 border-black px-6 py-3 text-[#2E2E2E] pixel-shadow hover:bg-[#FFD700]" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                    Start Quests →
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
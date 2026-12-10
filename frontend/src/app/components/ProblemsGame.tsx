import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { PYTHON_STARTER_CODE, describeTestResults, submitSolution } from '../api/dsa';
import { errorMessage } from '../api/client';
import { useProblem } from '../hooks/useProblem';
import { ErrorAnalyzer } from '../utils/errorAnalyzer';
import { QuestStatus } from './QuestStatus';
import { ArrowLeft, Heart, Trophy } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import Editor from '@monaco-editor/react';
import { toast } from 'sonner';

export function ProblemsGame() {
  const { problemId } = useParams();
  const { problem, isLoading, notFound, error, reload } = useProblem(problemId);

  const [code, setCode] = useState(PYTHON_STARTER_CODE);
  const [errors, setErrors] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [isEating, setIsEating] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [victory, setVictory] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [lastResults, setLastResults] = useState<{ passed: boolean; message: string }[]>([]);

  useEffect(() => {
    setCode(PYTHON_STARTER_CODE);
    setLastResults([]);
  }, [problemId]);

  if (isLoading || notFound || error || !problem) {
    return <QuestStatus isLoading={isLoading} notFound={notFound || (!isLoading && !error && !problem)} error={error} onRetry={reload} />;
  }

  const difficultyColors = {
    Easy: { bg: 'bg-[#4CAF50]', border: 'border-[#2E7D32]', icon: '🌱' },
    Medium: { bg: 'bg-[#FF9800]', border: 'border-[#E65100]', icon: '⚡' },
    Hard: { bg: 'bg-[#F44336]', border: 'border-[#C62828]', icon: '🔥' }
  };

  const difficulty = difficultyColors[problem.difficulty_label];

  const handleRunCode = async () => {
    if (!code.trim()) {
      toast.error('Write some code first!');
      return;
    }
    const attempt = attempts + 1;
    setAttempts(attempt);
    setIsRunning(true);

    try {
      const result = await submitSolution(problem.id, code, attempt);
      setLastResults(describeTestResults(result.submission_result));

      if (result.submission_result.passed) {
        setIsEating(true);
        toast.success('🍝 Perfect! All tests passed!');

        setTimeout(() => {
          setVictory(true);
        }, 2000);
      } else {
        ErrorAnalyzer.recordBackendErrors(result.error_analysis.errors);
        const newErrors = errors + 1;
        setErrors(newErrors);
        toast.error(`❌ Tests failed! Character hungry... (${newErrors}/5 errors)`);

        if (newErrors >= 5) {
          setGameOver(true);
        }
      }
    } catch (err) {
      // Server/network problems are not the player's fault: no heart lost.
      setAttempts(attempt - 1);
      toast.error(errorMessage(err));
    } finally {
      setIsRunning(false);
    }
  };

  const handleRestart = () => {
    setErrors(0);
    setAttempts(0);
    setGameOver(false);
    setVictory(false);
    setIsEating(false);
    setLastResults([]);
    setCode(PYTHON_STARTER_CODE);
  };

  if (gameOver) {
    return (
      <div className="min-h-screen py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="wood-texture border-8 border-[#5D4037] p-12 pixel-shadow-lg">
            <div className="text-8xl mb-6">😵</div>
            <h1 className="text-4xl text-white mb-6 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
              Quest Failed!
            </h1>
            <p className="text-2xl text-[#D7CCC8] mb-4" style={{ fontFamily: "'VT323', monospace" }}>
              5 failed attempts! Character starved...
            </p>
            <p className="text-xl text-[#D7CCC8] mb-8" style={{ fontFamily: "'VT323', monospace" }}>
              Mistakes saved for MineCode practice! 🎮
            </p>
            <div className="flex gap-4 justify-center">
              <button 
                onClick={handleRestart}
                className="bg-[#4CAF50] border-6 border-[#2E7D32] px-8 py-4 text-white pixel-shadow hover:bg-[#66BB6A]"
                style={{ fontFamily: "'Press Start 2P', cursive" }}
              >
                Try Again
              </button>
              <Link to="/minecode">
                <button className="bg-[#9C27B0] border-6 border-[#6A1B9A] px-8 py-4 text-white pixel-shadow hover:bg-[#BA68C8]"
                  style={{ fontFamily: "'Press Start 2P', cursive" }}
                >
                  Practice
                </button>
              </Link>
              <Link to="/problems">
                <button className="bg-[#8D6E63] border-6 border-[#5D4037] px-8 py-4 text-white pixel-shadow hover:bg-[#A1887F]"
                  style={{ fontFamily: "'Press Start 2P', cursive" }}
                >
                  Exit
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (victory) {
    return (
      <div className="min-h-screen py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="gold-texture border-8 border-[#F57C00] p-12 pixel-shadow-lg">
            <div className="text-8xl mb-6">🏆</div>
            <h1 className="text-4xl text-white mb-6 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
              Quest Complete!
            </h1>
            <div className="text-8xl mb-6 animate-bounce">😋🍝</div>
            <p className="text-2xl text-white mb-4" style={{ fontFamily: "'VT323', monospace" }}>
              Character is well fed!
            </p>
            <p className="text-xl text-white mb-8" style={{ fontFamily: "'VT323', monospace" }}>
              Solved in {attempts} attempts
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link to="/problems">
                <button className="bg-[#FF9800] border-6 border-[#E65100] px-8 py-4 text-white pixel-shadow hover:bg-[#FFB74D]"
                  style={{ fontFamily: "'Press Start 2P', cursive" }}
                >
                  Next Quest
                </button>
              </Link>
              <Link to="/minecode">
                <button className="bg-[#9C27B0] border-6 border-[#6A1B9A] px-8 py-4 text-white pixel-shadow hover:bg-[#BA68C8]"
                  style={{ fontFamily: "'Press Start 2P', cursive" }}
                >
                  Play MineCode
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col grass-texture">
      {/* Top Bar */}
      <div className="wood-texture border-b-8 border-[#5D4037] p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/problems">
            <button className="bg-[#8D6E63] border-4 border-[#5D4037] px-4 py-2 text-white pixel-shadow hover:bg-[#A1887F]"
              style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}
            >
              <ArrowLeft className="w-4 h-4 inline mr-2" />
              Back
            </button>
          </Link>

          <div className="flex items-center gap-4">
            <div className="stone-texture border-4 border-[#424242] px-4 py-2 pixel-shadow flex items-center gap-2">
              <span className="text-white" style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}>
                Lives:
              </span>
              {[...Array(5)].map((_, i) => (
                <Heart 
                  key={i} 
                  className={`w-5 h-5 ${i < (5 - errors) ? 'text-[#F44336] fill-[#F44336]' : 'text-[#616161]'}`}
                />
              ))}
            </div>
            
            <div className={`${difficulty.bg} border-4 ${difficulty.border} px-4 py-2 pixel-shadow flex items-center gap-2`}>
              <span className="text-xl">{difficulty.icon}</span>
              <span className="text-white" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '12px' }}>
                {problem.difficulty_label}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Problem & Character */}
        <div className="w-1/2 border-r-8 border-[#5D4037] overflow-y-auto wood-texture">
          <div className="p-6">
            <div className="bg-[#6D4C41] border-6 border-[#5D4037] p-6 pixel-shadow mb-6">
              <h1 className="text-2xl text-white pixel-text-shadow mb-4" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                {problem.title}
              </h1>
              <div className="flex flex-wrap gap-2">
                {problem.skills.map((topic, idx) => (
                  <div key={idx} className="bg-[#5D4037] border-2 border-[#3E2723] px-2 py-1">
                    <span className="text-white text-xs" style={{ fontFamily: "'VT323', monospace" }}>
                      {topic}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Character Area */}
            <div className="bg-[#87CEEB] border-6 border-[#5D9CEC] p-8 mb-6 relative overflow-hidden">
              <div className="absolute top-4 left-8 w-20 h-10 bg-white opacity-50" style={{ clipPath: 'polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)' }}></div>
              
              <div className="relative z-10 text-center">
                <div className={`inline-block transition-all duration-500 ${isEating ? 'scale-110' : ''}`}>
                  <div className="text-8xl mb-4">
                    {isEating ? '😋' : errors > 3 ? '😢' : errors > 1 ? '😐' : '😊'}
                  </div>
                  {isEating && (
                    <div className="text-7xl animate-bounce">🍝</div>
                  )}
                </div>
                
                <div className="bg-white border-4 border-black px-6 py-3 inline-block mt-4">
                  <p className="text-[#2E2E2E] text-xl" style={{ fontFamily: "'VT323', monospace" }}>
                    {isEating ? 'Delicious! 🍝' : errors > 2 ? 'Need food...' : 'Solve me to eat!'}
                  </p>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 h-12 grass-texture border-t-4 border-[#558B2F]"></div>
            </div>

            {/* Problem Description */}
            <div className="bg-[#D7CCC8] border-6 border-[#8D6E63] p-6 pixel-shadow mb-6">
              <h2 className="text-xl text-[#2E2E2E] mb-3" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                Description
              </h2>
              <p className="text-[#3E2723] whitespace-pre-line text-lg" style={{ fontFamily: "'VT323', monospace" }}>
                {problem.description}
              </p>
              {problem.input_format && (
                <p className="text-[#3E2723] whitespace-pre-line text-lg mt-3" style={{ fontFamily: "'VT323', monospace" }}>
                  <strong>Input:</strong> {problem.input_format}
                </p>
              )}
              {problem.output_format && (
                <p className="text-[#3E2723] whitespace-pre-line text-lg mt-2" style={{ fontFamily: "'VT323', monospace" }}>
                  <strong>Output:</strong> {problem.output_format}
                </p>
              )}
            </div>

            {/* Examples */}
            <div className="bg-[#D7CCC8] border-6 border-[#8D6E63] p-6 pixel-shadow">
              <h2 className="text-xl text-[#2E2E2E] mb-4" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                Examples
              </h2>
              <div className="space-y-4">
                {problem.examples.map((example, idx) => (
                  <div key={idx} className="bg-[#8D6E63] border-4 border-[#5D4037] p-4">
                    <div className="mb-2">
                      <span className="text-white font-bold" style={{ fontFamily: "'VT323', monospace" }}>Input:</span>
                      <pre className="mt-1 bg-[#5D4037] text-white px-2 py-1 border-2 border-black whitespace-pre-wrap" style={{ fontFamily: "'VT323', monospace" }}>
                        {example.input}
                      </pre>
                    </div>
                    <div>
                      <span className="text-white font-bold" style={{ fontFamily: "'VT323', monospace" }}>Output:</span>
                      <pre className="mt-1 bg-[#5D4037] text-white px-2 py-1 border-2 border-black whitespace-pre-wrap" style={{ fontFamily: "'VT323', monospace" }}>
                        {example.output}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Code Editor */}
        <div className="w-1/2 flex flex-col stone-texture">
          <div className="bg-[#424242] border-b-4 border-black px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-[#F44336]" />
                <div className="w-3 h-3 bg-[#FFB74D]" />
                <div className="w-3 h-3 bg-[#4CAF50]" />
                <span className="text-white ml-2" style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}>
                  Python 3 · stdin/stdout
                </span>
              </div>
              
              <button
                onClick={handleRunCode}
                disabled={isRunning}
                className={`px-8 py-3 border-6 text-white pixel-shadow ${
                  isRunning 
                    ? 'bg-[#757575] border-[#424242]'
                    : 'bg-[#4CAF50] border-[#2E7D32] hover:bg-[#66BB6A]'
                }`}
                style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '14px' }}
              >
                {isRunning ? 'Testing...' : '🍝 Feed!'}
              </button>
            </div>
          </div>

          <div className="flex-1 border-6 border-black overflow-hidden">
            <Editor
              height="100%"
              language="python"
              value={code}
              onChange={(value) => setCode(value || '')}
              theme="vs-dark"
              options={{
                minimap: { enabled: true },
                fontSize: 14,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
              }}
            />
          </div>

          {lastResults.length > 0 && (
            <div className="bg-[#2E2E2E] border-t-4 border-black max-h-40 overflow-y-auto p-3 space-y-2">
              {lastResults.map((result, idx) => (
                <div
                  key={idx}
                  className={`p-2 border-4 text-white whitespace-pre-wrap ${
                    result.passed ? 'bg-[#4CAF50] border-[#2E7D32]' : 'bg-[#F44336] border-[#C62828]'
                  }`}
                  style={{ fontFamily: "'VT323', monospace", fontSize: '16px' }}
                >
                  {result.message}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { dsaTopics } from '../data/dsaTopics';
import {
  PYTHON_STARTER_CODE,
  TOPIC_TO_SKILL,
  describeTestResults,
  fetchProblems,
  submitSolution,
  type ProblemSummary,
} from '../api/dsa';
import { errorMessage } from '../api/client';
import { useProblem } from '../hooks/useProblem';
import { ErrorAnalyzer } from '../utils/errorAnalyzer';
import { ArrowLeft, Heart, Trophy, AlertTriangle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import Editor from '@monaco-editor/react';
import { toast } from 'sonner';

// Number of backend practice problems per topic run (easiest first).
const PRACTICE_PROBLEM_COUNT = 3;

export function LearningGame() {
  const { topicId } = useParams();
  const topic = dsaTopics.find(t => t.id === topicId);
  
  const [currentProblemIndex, setCurrentProblemIndex] = useState(0);
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState(0);
  const [solved, setSolved] = useState(0);
  const [isEating, setIsEating] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [victory, setVictory] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [lastResults, setLastResults] = useState<{ passed: boolean; message: string }[]>([]);

  // Practice problems come from the backend bank, filtered by the topic's skill.
  const skillId = topicId ? TOPIC_TO_SKILL[topicId] : undefined;
  const [problems, setProblems] = useState<{ id: string; question: string }[]>([]);
  const [isLoadingProblems, setIsLoadingProblems] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!skillId) {
      setProblems([]);
      setIsLoadingProblems(false);
      return;
    }
    let cancelled = false;
    setIsLoadingProblems(true);
    setLoadError(null);
    fetchProblems(skillId)
      .then((data: ProblemSummary[]) => {
        if (cancelled) return;
        const easiest = [...data]
          .sort((a, b) => a.difficulty - b.difficulty)
          .slice(0, PRACTICE_PROBLEM_COUNT)
          .map(p => ({ id: p.id, question: p.title }));
        setProblems(easiest);
      })
      .catch(err => { if (!cancelled) setLoadError(errorMessage(err)); })
      .finally(() => { if (!cancelled) setIsLoadingProblems(false); });
    return () => { cancelled = true; };
  }, [skillId, reloadKey]);

  const currentProblem = problems[currentProblemIndex];
  const { problem: currentDetail } = useProblem(currentProblem?.id);

  useEffect(() => {
    setCode(PYTHON_STARTER_CODE);
    setAttempts(0);
    setLastResults([]);
  }, [currentProblem?.id]);

  if (!topic) {
    return (
      <div className="min-h-screen py-12 text-center">
        <h1 className="text-2xl text-[#2E2E2E]" style={{ fontFamily: "'Press Start 2P', cursive" }}>
          Topic Not Found
        </h1>
      </div>
    );
  }

  if (isLoadingProblems || loadError || problems.length === 0) {
    return (
      <div className="min-h-screen py-12 text-center">
        <div className="text-6xl mb-4">{isLoadingProblems ? '⛏️' : loadError ? '⚠️' : '🚧'}</div>
        <h1 className="text-2xl text-[#2E2E2E] mb-4" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
          {isLoadingProblems ? 'Loading Practice...' : loadError ? 'Could Not Load Practice' : 'No Practice Quests Yet'}
        </h1>
        {!isLoadingProblems && (
          <p className="text-xl text-[#3E2723] mb-6" style={{ fontFamily: "'VT323', monospace" }}>
            {loadError ?? `There are no ${topic.name} problems in the problem bank yet.`}
          </p>
        )}
        {!isLoadingProblems && (
          <div className="flex gap-4 justify-center">
            {loadError && (
              <button
                onClick={() => setReloadKey(k => k + 1)}
                className="bg-[#4CAF50] border-6 border-[#2E7D32] px-6 py-3 text-white pixel-shadow"
                style={{ fontFamily: "'Press Start 2P', cursive" }}
              >
                Retry
              </button>
            )}
            <Link to="/learn">
              <button className="bg-[#8D6E63] border-6 border-[#5D4037] px-6 py-3 text-white pixel-shadow" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                ← Back
              </button>
            </Link>
          </div>
        )}
      </div>
    );
  }

  const handleRunCode = async () => {
    if (!currentProblem) return;
    if (!code.trim()) {
      toast.error('Write some code first!');
      return;
    }
    const attempt = attempts + 1;
    setAttempts(attempt);
    setIsRunning(true);

    try {
      const result = await submitSolution(currentProblem.id, code, attempt);
      setLastResults(describeTestResults(result.submission_result));

      if (result.submission_result.passed) {
        setIsEating(true);
        setSolved(prev => prev + 1);
        toast.success('🍝 Yum! Code works!');

        setTimeout(() => {
          setIsEating(false);
          setShowEditor(false);

          if (currentProblemIndex >= problems.length - 1) {
            setVictory(true);
          } else {
            setCurrentProblemIndex(prev => prev + 1);
          }
        }, 2000);
      } else {
        ErrorAnalyzer.recordBackendErrors(result.error_analysis.errors);
        const newErrors = errors + 1;
        setErrors(newErrors);
        toast.error(`❌ Wrong! Hungry... (${newErrors}/5 errors)`);

        if (newErrors >= 5) {
          setGameOver(true);
        }
      }
    } catch (err) {
      // Server/network problems are not the player's fault: no life lost.
      setAttempts(attempt - 1);
      toast.error(errorMessage(err));
    } finally {
      setIsRunning(false);
    }
  };

  const handleRestart = () => {
    setCurrentProblemIndex(0);
    setErrors(0);
    setSolved(0);
    setGameOver(false);
    setVictory(false);
    setShowEditor(false);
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
              Game Over!
            </h1>
            <p className="text-2xl text-[#D7CCC8] mb-8" style={{ fontFamily: "'VT323', monospace" }}>
              Too many mistakes! The character starved...
            </p>
            <div className="flex gap-4 justify-center">
              <button 
                onClick={handleRestart}
                className="bg-[#4CAF50] border-6 border-[#2E7D32] px-8 py-4 text-white pixel-shadow hover:bg-[#66BB6A]"
                style={{ fontFamily: "'Press Start 2P', cursive" }}
              >
                Try Again
              </button>
              <Link to="/learn">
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
              Victory!
            </h1>
            <p className="text-2xl text-white mb-4" style={{ fontFamily: "'VT323', monospace" }}>
              You fed the character with {solved} correct solutions!
            </p>
            <p className="text-xl text-white mb-8" style={{ fontFamily: "'VT323', monospace" }}>
              {topic.name} mastered! 🎉
            </p>
            <div className="flex gap-4 justify-center">
              <Link to="/problems">
                <button className="bg-[#FF9800] border-6 border-[#E65100] px-8 py-4 text-white pixel-shadow hover:bg-[#FFB74D]"
                  style={{ fontFamily: "'Press Start 2P', cursive" }}
                >
                  Play Quests
                </button>
              </Link>
              <Link to="/learn">
                <button className="bg-[#4CAF50] border-6 border-[#2E7D32] px-8 py-4 text-white pixel-shadow hover:bg-[#66BB6A]"
                  style={{ fontFamily: "'Press Start 2P', cursive" }}
                >
                  Learn More
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/learn" className="inline-block mb-6">
          <button className="bg-[#8D6E63] border-4 border-[#5D4037] px-4 py-2 text-white pixel-shadow hover:bg-[#A1887F]"
            style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}
          >
            <ArrowLeft className="w-4 h-4 inline mr-2" />
            Back
          </button>
        </Link>

        {/* Stats Bar */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="stone-texture border-6 border-[#424242] p-4 pixel-shadow">
            <div className="flex items-center justify-between">
              <span className="text-white" style={{ fontFamily: "'VT323', monospace", fontSize: '20px' }}>
                Lives
              </span>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <Heart 
                    key={i} 
                    className={`w-6 h-6 ${i < (5 - errors) ? 'text-[#F44336] fill-[#F44336]' : 'text-[#616161]'}`}
                  />
                ))}
              </div>
            </div>
          </div>
          
          <div className="gold-texture border-6 border-[#F57C00] p-4 pixel-shadow">
            <div className="text-center">
              <div className="text-white text-2xl font-bold" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                {solved}
              </div>
              <div className="text-white" style={{ fontFamily: "'VT323', monospace" }}>
                Fed 🍝
              </div>
            </div>
          </div>
          
          <div className="bg-[#4CAF50] border-6 border-[#2E7D32] p-4 pixel-shadow">
            <div className="text-center">
              <div className="text-white text-2xl font-bold" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                {currentProblemIndex + 1}/{problems.length}
              </div>
              <div className="text-white" style={{ fontFamily: "'VT323', monospace" }}>
                Progress
              </div>
            </div>
          </div>
        </div>

        {/* Game Area */}
        <div className="wood-texture border-8 border-[#5D4037] p-8 pixel-shadow-lg">
          <h2 className="text-2xl text-white mb-6 pixel-text-shadow text-center" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
            {topic.name} Challenge
          </h2>

          {/* Character */}
          <div className="bg-[#87CEEB] border-6 border-[#5D9CEC] p-8 mb-6 text-center relative overflow-hidden">
            {/* Clouds */}
            <div className="absolute top-4 left-8 w-20 h-10 bg-white opacity-50" style={{ clipPath: 'polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)' }}></div>
            <div className="absolute top-8 right-12 w-24 h-12 bg-white opacity-50" style={{ clipPath: 'polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)' }}></div>
            
            <div className="relative z-10">
              <div className={`inline-block transition-all duration-500 ${isEating ? 'scale-110' : ''}`}>
                <div className="text-9xl mb-4">
                  {isEating ? '😋' : errors > 3 ? '😢' : errors > 1 ? '😐' : '😊'}
                </div>
                {isEating && (
                  <div className="text-7xl animate-bounce">🍝</div>
                )}
              </div>
              
              <div className="bg-white border-4 border-black px-6 py-3 inline-block mt-4">
                <p className="text-[#2E2E2E] text-xl" style={{ fontFamily: "'VT323', monospace" }}>
                  {isEating ? 'Yummy! 🍝' : errors > 2 ? 'So hungry...' : 'Feed me with code!'}
                </p>
              </div>
            </div>

            {/* Ground */}
            <div className="absolute bottom-0 left-0 right-0 h-16 grass-texture border-t-4 border-[#558B2F]"></div>
          </div>

          {/* Problems Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {problems.map((problem, idx) => (
              <button
                key={idx}
                onClick={() => {
                  if (idx === currentProblemIndex) {
                    setShowEditor(true);
                  }
                }}
                disabled={idx !== currentProblemIndex}
                className={`p-6 border-6 pixel-shadow transition-all ${
                  idx < currentProblemIndex
                    ? 'bg-[#4CAF50] border-[#2E7D32]'
                    : idx === currentProblemIndex
                    ? 'bg-[#FFB74D] border-[#F57C00] hover:scale-105'
                    : 'bg-[#BDBDBD] border-[#757575] opacity-50'
                }`}
              >
                <div className="text-4xl mb-3">
                  {idx < currentProblemIndex ? '✅' : idx === currentProblemIndex ? '📝' : '🔒'}
                </div>
                <div className="text-white text-lg" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '12px', lineHeight: '1.6' }}>
                  {problem.question}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Code Editor Dialog */}
        <Dialog open={showEditor} onOpenChange={setShowEditor}>
          <DialogContent className="max-w-6xl h-[90vh] wood-texture border-8 border-[#5D4037]">
            <DialogHeader>
              <DialogTitle className="text-2xl text-white pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                {currentProblem?.question}
              </DialogTitle>
              <DialogDescription className="text-[#D7CCC8] text-lg" style={{ fontFamily: "'VT323', monospace" }}>
                Write Python (read stdin, print stdout) to feed the character! 🍝
              </DialogDescription>
            </DialogHeader>

            {currentDetail && (
              <div className="max-h-40 overflow-y-auto bg-[#D7CCC8] border-4 border-[#8D6E63] p-3 text-[#3E2723] whitespace-pre-line" style={{ fontFamily: "'VT323', monospace", fontSize: '17px' }}>
                <p>{currentDetail.description}</p>
                {currentDetail.input_format && <p className="mt-2"><strong>Input:</strong> {currentDetail.input_format}</p>}
                {currentDetail.output_format && <p className="mt-1"><strong>Output:</strong> {currentDetail.output_format}</p>}
                {currentDetail.examples[0] && (
                  <p className="mt-1">
                    <strong>Example:</strong> {currentDetail.examples[0].input} → {currentDetail.examples[0].output}
                  </p>
                )}
              </div>
            )}

            {lastResults.length > 0 && (
              <div className="space-y-1">
                {lastResults.map((result, idx) => (
                  <div
                    key={idx}
                    className={`px-2 py-1 border-4 text-white whitespace-pre-wrap ${
                      result.passed ? 'bg-[#4CAF50] border-[#2E7D32]' : 'bg-[#F44336] border-[#C62828]'
                    }`}
                    style={{ fontFamily: "'VT323', monospace", fontSize: '16px' }}
                  >
                    {result.message}
                  </div>
                ))}
              </div>
            )}

            <div className="flex-1 flex flex-col">
              <div className="flex-1 border-6 border-black overflow-hidden mb-4">
                <Editor
                  height="100%"
                  language="python"
                  value={code}
                  onChange={(value) => setCode(value || '')}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                  }}
                />
              </div>
              
              <div className="flex gap-4">
                <button
                  onClick={handleRunCode}
                  disabled={isRunning}
                  className={`flex-1 px-6 py-4 border-6 text-white pixel-shadow ${
                    isRunning 
                      ? 'bg-[#757575] border-[#424242]'
                      : 'bg-[#4CAF50] border-[#2E7D32] hover:bg-[#66BB6A]'
                  }`}
                  style={{ fontFamily: "'Press Start 2P', cursive" }}
                >
                  {isRunning ? 'Testing...' : '🍝 Feed Character'}
                </button>
                <button
                  onClick={() => setShowEditor(false)}
                  className="px-6 py-4 border-6 bg-[#F44336] border-[#C62828] text-white pixel-shadow hover:bg-[#EF5350]"
                  style={{ fontFamily: "'Press Start 2P', cursive" }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

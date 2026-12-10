import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { PYTHON_STARTER_CODE, describeTestResults, submitSolution, type SubmissionResponse } from '../api/dsa';
import { errorMessage } from '../api/client';
import { useProblem } from '../hooks/useProblem';
import { ErrorAnalyzer } from '../utils/errorAnalyzer';
import { QuestStatus } from './QuestStatus';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ArrowLeft, Play, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import Editor from '@monaco-editor/react';
import { toast } from 'sonner';

export function ProblemSolve() {
  const { problemId } = useParams();
  const { problem, isLoading, notFound, error, reload } = useProblem(problemId);
  const [code, setCode] = useState(PYTHON_STARTER_CODE);
  const [output, setOutput] = useState<{ passed: boolean; message: string }[]>([]);
  const [feedback, setFeedback] = useState<SubmissionResponse | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  // Reset the editor when navigating to another problem.
  useEffect(() => {
    setCode(PYTHON_STARTER_CODE);
    setOutput([]);
    setFeedback(null);
    setAttempts(0);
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
      setOutput(describeTestResults(result.submission_result));
      setFeedback(result);

      if (result.submission_result.passed) {
        toast.success('🎉 All tests passed!');
      } else {
        toast.error('❌ Some tests failed');
        const recorded = ErrorAnalyzer.recordBackendErrors(result.error_analysis.errors);
        if (recorded.length > 0) {
          toast.info('🎮 Mistakes saved for MineCode!');
        }
      }
    } catch (err) {
      setAttempts(attempt - 1);
      toast.error(errorMessage(err));
    } finally {
      setIsRunning(false);
    }
  };

  const constraints = problem.constraints.split('\n').filter(line => line.trim());

  return (
    <div className="h-[calc(100vh-5rem)] flex grass-texture">
      {/* Left Panel */}
      <div className="w-1/2 border-r-8 border-[#5D4037] overflow-y-auto wood-texture">
        <div className="p-6">
          <Link to="/problems" className="inline-block mb-6">
            <button className="bg-[#8D6E63] border-4 border-[#5D4037] px-4 py-2 text-white pixel-shadow hover:bg-[#A1887F]" style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}>
              <ArrowLeft className="w-4 h-4 inline mr-2" />
              Back to Quests
            </button>
          </Link>

          <div className="mb-6 bg-[#6D4C41] border-4 border-[#5D4037] p-4 pixel-shadow">
            <div className="flex items-start justify-between mb-3">
              <h1 className="text-2xl text-white pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                {problem.title}
              </h1>
              <div className={`${difficulty.bg} border-3 ${difficulty.border} px-3 py-1 flex items-center gap-2`}>
                <span className="text-xl">{difficulty.icon}</span>
                <span className="text-white" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '10px' }}>
                  {problem.difficulty_label}
                </span>
              </div>
            </div>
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

          <div className="space-y-6 bg-[#D7CCC8] border-4 border-[#8D6E63] p-6 pixel-shadow">
            <div>
              <h2 className="text-xl text-[#2E2E2E] mb-3" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                Description
              </h2>
              <p className="text-[#3E2723] whitespace-pre-line text-lg" style={{ fontFamily: "'VT323', monospace" }}>
                {problem.description}
              </p>
            </div>

            {problem.input_format && (
              <div>
                <h2 className="text-xl text-[#2E2E2E] mb-3" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                  Input Format
                </h2>
                <p className="text-[#3E2723] whitespace-pre-line text-lg" style={{ fontFamily: "'VT323', monospace" }}>
                  {problem.input_format}
                </p>
              </div>
            )}

            {problem.output_format && (
              <div>
                <h2 className="text-xl text-[#2E2E2E] mb-3" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                  Output Format
                </h2>
                <p className="text-[#3E2723] whitespace-pre-line text-lg" style={{ fontFamily: "'VT323', monospace" }}>
                  {problem.output_format}
                </p>
              </div>
            )}

            <div>
              <h2 className="text-xl text-[#2E2E2E] mb-3" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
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
                    <div className="mb-2">
                      <span className="text-white font-bold" style={{ fontFamily: "'VT323', monospace" }}>Output:</span>
                      <pre className="mt-1 bg-[#5D4037] text-white px-2 py-1 border-2 border-black whitespace-pre-wrap" style={{ fontFamily: "'VT323', monospace" }}>
                        {example.output}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {constraints.length > 0 && (
              <div>
                <h2 className="text-xl text-[#2E2E2E] mb-3" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                  Constraints
                </h2>
                <ul className="space-y-2">
                  {constraints.map((constraint, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-[#5D4037] mt-2 flex-shrink-0" />
                      <code className="text-[#3E2723]" style={{ fontFamily: "'VT323', monospace" }}>
                        {constraint}
                      </code>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Panel - Code Editor */}
      <div className="w-1/2 flex flex-col stone-texture">
        <div className="bg-[#424242] border-b-4 border-black px-4 py-3 flex items-center justify-between">
          <div className="bg-[#616161] border-4 border-black text-white pixel-shadow px-4 py-2" style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}>
            Python 3 · reads stdin, prints stdout
          </div>

          <button
            onClick={handleRunCode}
            disabled={isRunning}
            className={`px-6 py-3 border-4 text-white pixel-shadow hover:scale-105 transition-all ${
              isRunning
                ? 'bg-[#757575] border-[#424242]'
                : 'bg-[#4CAF50] border-[#2E7D32] hover:bg-[#66BB6A]'
            }`}
            style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '12px' }}
          >
            <Play className="w-4 h-4 inline mr-2" />
            {isRunning ? 'Running...' : 'Run Code'}
          </button>
        </div>

        <div className="flex-1 overflow-hidden border-4 border-black">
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

        {output.length > 0 && (
          <div className="bg-[#2E2E2E] border-t-4 border-black max-h-72 overflow-y-auto">
            <Tabs defaultValue="results" className="w-full">
              <TabsList className="w-full bg-[#1A1A1A] rounded-none border-b-4 border-black">
                <TabsTrigger value="results" className="flex-1" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '12px' }}>
                  Test Results
                </TabsTrigger>
                {feedback && (
                  <TabsTrigger value="progress" className="flex-1" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '12px' }}>
                    Progress
                  </TabsTrigger>
                )}
              </TabsList>
              <TabsContent value="results" className="p-4 space-y-2">
                {output.map((result, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 p-3 border-4 ${
                      result.passed
                        ? 'bg-[#4CAF50] border-[#2E7D32]'
                        : 'bg-[#F44336] border-[#C62828]'
                    }`}
                  >
                    {result.passed ? (
                      <CheckCircle className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
                    )}
                    <span className="text-white whitespace-pre-wrap" style={{ fontFamily: "'VT323', monospace", fontSize: '16px' }}>
                      {result.message}
                    </span>
                  </div>
                ))}

                {feedback && feedback.error_analysis.errors.length > 0 && (
                  <div className="flex items-start gap-3 p-3 bg-[#9C27B0] border-4 border-[#6A1B9A] mt-4">
                    <AlertCircle className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
                    <div className="text-white">
                      <div className="font-bold mb-1" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '10px' }}>
                        MISTAKES RECORDED!
                      </div>
                      <ul className="text-sm space-y-1" style={{ fontFamily: "'VT323', monospace" }}>
                        {feedback.error_analysis.errors.map(err => (
                          <li key={err.error_id}>
                            • {err.description}{err.line_number ? ` (line ${err.line_number})` : ''}
                          </li>
                        ))}
                      </ul>
                      <div className="text-sm mt-1" style={{ fontFamily: "'VT323', monospace" }}>
                        Visit <Link to="/minecode" className="underline">MineCode</Link> to learn from your errors!
                      </div>
                    </div>
                  </div>
                )}
              </TabsContent>
              {feedback && (
                <TabsContent value="progress" className="p-4 space-y-3 text-white" style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}>
                  <div>
                    Learning state: <span className="uppercase text-[#FFD700]">{feedback.learner_state.learning_state}</span>
                  </div>
                  {Object.entries(feedback.learner_state.mastery_update).map(([skill, change]) => (
                    <div key={skill}>
                      {skill.replace(/_/g, ' ')}: {Math.round(change.old * 100)}% → {Math.round(change.new * 100)}%
                    </div>
                  ))}
                  {feedback.next_problem && (
                    <Link to={`/problems/${feedback.next_problem._id}`}>
                      <button className="mt-2 bg-[#FFD700] border-4 border-black px-4 py-2 text-[#2E2E2E] pixel-shadow hover:bg-[#FFF59D]" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '10px' }}>
                        Next Quest: {feedback.next_problem.title} →
                      </button>
                    </Link>
                  )}
                </TabsContent>
              )}
            </Tabs>
          </div>
        )}
      </div>
    </div>
  );
}

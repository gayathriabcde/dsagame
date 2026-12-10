import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { ErrorAnalyzer } from '../utils/errorAnalyzer';
import { GameEngine, GameQuestion } from '../utils/gameEngine';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { AlertCircle, Trophy, Pickaxe, Coins, Heart, Star } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

type BlockType = 'dirt' | 'stone' | 'coal' | 'iron' | 'gold' | 'diamond' | 'bedrock' | 'empty' | 'question';

interface Block {
  id: string;
  type: BlockType;
  x: number;
  y: number;
  question?: GameQuestion;
  tokens?: number;
  mined?: boolean;
}

export function MineCodeGame() {
  const [mistakePatterns, setMistakePatterns] = useState(ErrorAnalyzer.getMistakePatterns());
  const [questions, setQuestions] = useState<GameQuestion[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [playerPos, setPlayerPos] = useState({ x: 2, y: 1 });
  const [tokens, setTokens] = useState(100);
  const [currentQuestion, setCurrentQuestion] = useState<GameQuestion | null>(null);
  const [showQuestion, setShowQuestion] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [victory, setVictory] = useState(false);
  const [playerAnimation, setPlayerAnimation] = useState('idle'); // idle, mining, celebrating, sad
  const [depth, setDepth] = useState(0);
  const [collectingTokens, setCollectingTokens] = useState<{ x: number; y: number; amount: number }[]>([]);

  useEffect(() => {
    const patterns = ErrorAnalyzer.getMistakePatterns();
    setMistakePatterns(patterns);
    
    if (patterns.length > 0) {
      const generatedQuestions = GameEngine.generateQuestionsFromPatterns(patterns);
      setQuestions(generatedQuestions);
      generateWorld(generatedQuestions);
    }
  }, []);

  const generateWorld = (questionsList: GameQuestion[]) => {
    const newBlocks: Block[] = [];
    const gridWidth = 9;
    const gridHeight = 12;

    // Generate layered world
    for (let y = 0; y < gridHeight; y++) {
      for (let x = 0; x < gridWidth; x++) {
        let blockType: BlockType = 'dirt';
        let tokens = 0;
        let hasQuestion = false;
        let question: GameQuestion | undefined;

        // Top layer - easy access
        if (y < 2) {
          blockType = 'dirt';
        }
        // Upper layers - coal and questions
        else if (y < 4) {
          const rand = Math.random();
          if (rand > 0.7 && questionsList.length > 0) {
            blockType = 'question';
            question = questionsList[Math.floor(Math.random() * questionsList.length)];
            hasQuestion = true;
          } else if (rand > 0.5) {
            blockType = 'coal';
            tokens = 5;
          } else {
            blockType = 'stone';
          }
        }
        // Middle layers - iron and more questions
        else if (y < 7) {
          const rand = Math.random();
          if (rand > 0.6 && questionsList.length > 0) {
            blockType = 'question';
            question = questionsList[Math.floor(Math.random() * questionsList.length)];
            hasQuestion = true;
          } else if (rand > 0.4) {
            blockType = 'iron';
            tokens = 10;
          } else if (rand > 0.2) {
            blockType = 'coal';
            tokens = 5;
          } else {
            blockType = 'stone';
          }
        }
        // Deep layers - gold and diamonds
        else if (y < 10) {
          const rand = Math.random();
          if (rand > 0.7 && questionsList.length > 0) {
            blockType = 'question';
            question = questionsList[Math.floor(Math.random() * questionsList.length)];
            hasQuestion = true;
          } else if (rand > 0.6) {
            blockType = 'gold';
            tokens = 20;
          } else if (rand > 0.4) {
            blockType = 'iron';
            tokens = 10;
          } else {
            blockType = 'stone';
          }
        }
        // Deepest layers - diamonds and rare questions
        else if (y < 11) {
          const rand = Math.random();
          if (rand > 0.5 && questionsList.length > 0) {
            blockType = 'question';
            question = questionsList[Math.floor(Math.random() * questionsList.length)];
            hasQuestion = true;
          } else if (rand > 0.3) {
            blockType = 'diamond';
            tokens = 50;
          } else if (rand > 0.2) {
            blockType = 'gold';
            tokens = 20;
          } else {
            blockType = 'stone';
          }
        }
        // Bedrock at bottom
        else {
          blockType = 'bedrock';
        }

        newBlocks.push({
          id: `${x}-${y}`,
          type: blockType,
          x,
          y,
          question: hasQuestion ? question : undefined,
          tokens,
          mined: false
        });
      }
    }

    // Clear spawn area
    for (let y = 0; y < 2; y++) {
      for (let x = 1; x < 4; x++) {
        const block = newBlocks.find(b => b.x === x && b.y === y);
        if (block) block.type = 'empty';
      }
    }

    setBlocks(newBlocks);
  };

  const getBlockColor = (type: BlockType) => {
    const colors = {
      dirt: 'bg-[#8B4513]',
      stone: 'bg-[#808080]',
      coal: 'bg-[#2C2C2C]',
      iron: 'bg-[#C0C0C0]',
      gold: 'bg-[#FFD700]',
      diamond: 'bg-[#00CED1]',
      bedrock: 'bg-[#1a1a1a]',
      empty: 'bg-transparent',
      question: 'bg-gradient-to-br from-[#9C27B0] to-[#6A1B9A]'
    };
    return colors[type];
  };

  const getBlockEmoji = (type: BlockType) => {
    const emojis = {
      dirt: '🟫',
      stone: '⬜',
      coal: '⬛',
      iron: '⚙️',
      gold: '💰',
      diamond: '💎',
      bedrock: '🔲',
      empty: '',
      question: '❓'
    };
    return emojis[type];
  };

  const canMineBlock = (block: Block) => {
    const dx = Math.abs(block.x - playerPos.x);
    const dy = Math.abs(block.y - playerPos.y);
    return !block.mined && block.type !== 'empty' && block.type !== 'bedrock' && (dx <= 1 && dy <= 1);
  };

  const handleBlockClick = (block: Block) => {
    if (!canMineBlock(block)) {
      if (block.type === 'bedrock') {
        toast.error('🔲 Bedrock is unbreakable!');
      } else if (block.mined) {
        toast.info('Already mined!');
      } else {
        toast.info('Too far! Move closer to mine.');
      }
      return;
    }

    setPlayerAnimation('mining');
    setSelectedBlock(block);

    setTimeout(() => {
      if (block.type === 'question') {
        setCurrentQuestion(block.question || null);
        setShowQuestion(true);
        setPlayerAnimation('idle');
      } else {
        // Mine the block
        mineBlock(block);
      }
    }, 500);
  };

  const mineBlock = (block: Block) => {
    setBlocks(prev => prev.map(b => 
      b.id === block.id ? { ...b, mined: true, type: 'empty' } : b
    ));

    if (block.tokens && block.tokens > 0) {
      setTokens(prev => prev + block.tokens!);
      
      // Add floating token animation
      setCollectingTokens(prev => [...prev, { 
        x: block.x, 
        y: block.y, 
        amount: block.tokens! 
      }]);
      
      setTimeout(() => {
        setCollectingTokens(prev => prev.filter(t => !(t.x === block.x && t.y === block.y)));
      }, 1000);

      const blockNames = {
        coal: 'Coal',
        iron: 'Iron',
        gold: 'Gold',
        diamond: 'Diamond',
        stone: 'Stone',
        dirt: 'Dirt'
      };

      toast.success(`⛏️ Mined ${blockNames[block.type as keyof typeof blockNames]}! +${block.tokens} tokens`);
    }

    setPlayerAnimation('idle');
    setSelectedBlock(null);

    // Check victory - all valuable blocks mined
    const remainingValuable = blocks.filter(b => 
      !b.mined && (b.type === 'question' || (b.tokens && b.tokens > 0))
    );
    if (remainingValuable.length <= 1) {
      setTimeout(() => setVictory(true), 500);
    }
  };

  const handleAnswer = (answerIndex: number) => {
    if (!currentQuestion || !selectedBlock) return;

    setQuestionsAnswered(prev => prev + 1);

    if (answerIndex === currentQuestion.correctAnswer) {
      setCorrectAnswers(prev => prev + 1);
      const reward = getDifficultyReward(currentQuestion.difficulty);
      setTokens(prev => prev + reward);
      setPlayerAnimation('celebrating');
      
      // Add floating token animation
      setCollectingTokens(prev => [...prev, { 
        x: selectedBlock.x, 
        y: selectedBlock.y, 
        amount: reward 
      }]);
      
      setTimeout(() => {
        setCollectingTokens(prev => prev.filter(t => !(t.x === selectedBlock.x && t.y === selectedBlock.y)));
      }, 1000);

      toast.success(`🎉 CORRECT! +${reward} Tokens`, {
        description: currentQuestion.explanation
      });

      setTimeout(() => {
        mineBlock(selectedBlock);
        setShowQuestion(false);
        setCurrentQuestion(null);
        setPlayerAnimation('idle');
      }, 2000);
    } else {
      const penalty = getDifficultyReward(currentQuestion.difficulty);
      const newTokens = Math.max(0, tokens - penalty);
      setTokens(newTokens);
      setPlayerAnimation('sad');
      
      toast.error(`❌ WRONG! -${penalty} Tokens`, {
        description: currentQuestion.explanation
      });

      if (newTokens <= 0) {
        setTimeout(() => {
          setGameOver(true);
          setShowQuestion(false);
        }, 2000);
      } else {
        setTimeout(() => {
          setShowQuestion(false);
          setCurrentQuestion(null);
          setPlayerAnimation('idle');
          setSelectedBlock(null);
        }, 2000);
      }
    }
  };

  const getDifficultyReward = (difficulty: string) => {
    switch(difficulty) {
      case 'Easy': return 10;
      case 'Medium': return 20;
      case 'Hard': return 50;
      default: return 10;
    }
  };

  const movePlayer = (dx: number, dy: number) => {
    const newX = Math.max(0, Math.min(8, playerPos.x + dx));
    const newY = Math.max(0, Math.min(10, playerPos.y + dy));
    
    const targetBlock = blocks.find(b => b.x === newX && b.y === newY);
    if (!targetBlock || targetBlock.type === 'empty' || targetBlock.mined) {
      setPlayerPos({ x: newX, y: newY });
      setDepth(newY);
    } else {
      toast.info('Block in the way! Mine it first.');
    }
  };

  const handleReset = () => {
    const patterns = ErrorAnalyzer.getMistakePatterns();
    const generatedQuestions = GameEngine.generateQuestionsFromPatterns(patterns);
    setQuestions(generatedQuestions);
    generateWorld(generatedQuestions);
    setPlayerPos({ x: 2, y: 1 });
    setTokens(100);
    setQuestionsAnswered(0);
    setCorrectAnswers(0);
    setGameOver(false);
    setVictory(false);
    setPlayerAnimation('idle');
    setDepth(0);
    toast.info('🔄 New mine generated!');
  };

  const getPlayerEmoji = () => {
    if (playerAnimation === 'celebrating') return '🎉';
    if (playerAnimation === 'sad') return '😢';
    if (playerAnimation === 'mining') return '⛏️';
    return '🧑‍💼';
  };

  if (mistakePatterns.length === 0) {
    return (
      <div className="min-h-screen py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="wood-texture border-6 border-[#5D4037] p-12 text-center pixel-shadow-lg">
            <div className="w-24 h-24 bg-[#9C27B0] border-6 border-[#6A1B9A] mx-auto mb-6 flex items-center justify-center text-5xl">
              🎮
            </div>
            <h1 className="text-3xl text-white mb-6 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
              Welcome to MineCode!
            </h1>
            <p className="text-xl text-[#D7CCC8] mb-6" style={{ fontFamily: "'VT323', monospace" }}>
              Mine blocks and answer questions to collect tokens!
            </p>
            <div className="bg-[#FFB74D] border-4 border-[#F57C00] p-6 mb-6">
              <AlertCircle className="w-12 h-12 text-[#E65100] mx-auto mb-3" />
              <p className="text-[#3E2723] text-lg" style={{ fontFamily: "'VT323', monospace" }}>
                No mistakes recorded yet! Solve problems first to generate questions.
              </p>
            </div>
            <Link to="/problems">
              <button className="bg-[#4CAF50] border-6 border-[#2E7D32] px-8 py-4 text-white pixel-shadow hover:bg-[#66BB6A]" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                Start Quests →
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (gameOver) {
    return (
      <div className="min-h-screen py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="wood-texture border-8 border-[#5D4037] p-12 pixel-shadow-lg">
            <div className="text-8xl mb-6">💀</div>
            <h1 className="text-4xl text-white mb-6 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
              Cave Collapsed!
            </h1>
            <p className="text-2xl text-[#D7CCC8] mb-4" style={{ fontFamily: "'VT323', monospace" }}>
              You ran out of tokens!
            </p>
            <p className="text-xl text-[#D7CCC8] mb-8" style={{ fontFamily: "'VT323', monospace" }}>
              Mined to depth: {depth} | Answered: {questionsAnswered} | Correct: {correctAnswers}
            </p>
            <div className="bg-[#F44336] border-6 border-[#C62828] p-6 mb-8">
              <p className="text-white text-xl mb-4" style={{ fontFamily: "'VT323', monospace" }}>
                Practice more problems to improve your mining skills!
              </p>
            </div>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link to="/problems">
                <button className="bg-[#FF9800] border-6 border-[#E65100] px-8 py-4 text-white pixel-shadow hover:bg-[#FFB74D]" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                  Practice →
                </button>
              </Link>
              <button 
                onClick={handleReset}
                className="bg-[#4CAF50] border-6 border-[#2E7D32] px-8 py-4 text-white pixel-shadow hover:bg-[#66BB6A]"
                style={{ fontFamily: "'Press Start 2P', cursive" }}
              >
                New Mine
              </button>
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
              Mine Cleared!
            </h1>
            <div className="text-8xl mb-6">💎⛏️🎉</div>
            <p className="text-2xl text-white mb-4" style={{ fontFamily: "'VT323', monospace" }}>
              You mined all the valuable blocks!
            </p>
            <div className="bg-white border-6 border-black p-6 mb-8">
              <div className="text-5xl font-bold text-[#FFD700] mb-2" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                {tokens}
              </div>
              <div className="text-[#2E2E2E] text-xl" style={{ fontFamily: "'VT323', monospace" }}>
                Final Tokens
              </div>
            </div>
            <p className="text-xl text-white mb-8" style={{ fontFamily: "'VT323', monospace" }}>
              Depth: {depth} | Correct: {correctAnswers}/{questionsAnswered}
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link to="/problems">
                <button className="bg-[#FF9800] border-6 border-[#E65100] px-8 py-4 text-white pixel-shadow hover:bg-[#FFB74D]" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                  More Quests
                </button>
              </Link>
              <button 
                onClick={handleReset}
                className="bg-[#9C27B0] border-6 border-[#6A1B9A] px-8 py-4 text-white pixel-shadow hover:bg-[#BA68C8]"
                style={{ fontFamily: "'Press Start 2P', cursive" }}
              >
                New Mine
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-6 text-center">
          <h1 className="text-3xl text-[#2E2E2E] mb-2 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
            ⛏️ MineCode ⛏️
          </h1>
          <p className="text-xl text-[#3E2723]" style={{ fontFamily: "'VT323', monospace" }}>
            Mine blocks and answer questions!
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Stats Panel */}
          <div className="space-y-4">
            {/* Tokens */}
            <div className="gold-texture border-6 border-[#F57C00] p-4 pixel-shadow">
              <div className="text-center">
                <Coins className="w-8 h-8 mx-auto mb-2 text-white" />
                <div className="text-4xl font-bold text-white mb-1" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                  {tokens}
                </div>
                <div className="text-white text-sm" style={{ fontFamily: "'VT323', monospace" }}>
                  Tokens
                </div>
                <div className="mt-3 h-6 bg-[#8D6E63] border-3 border-black overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${
                      tokens >= 60 ? 'bg-[#4CAF50]' : tokens >= 30 ? 'bg-[#FF9800]' : 'bg-[#F44336]'
                    }`}
                    style={{ width: `${Math.min(tokens, 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="stone-texture border-6 border-[#424242] p-4 pixel-shadow">
              <div className="space-y-3">
                <div className="flex justify-between items-center text-white" style={{ fontFamily: "'VT323', monospace" }}>
                  <span>Depth:</span>
                  <span className="font-bold">{depth}m</span>
                </div>
                <div className="flex justify-between items-center text-white" style={{ fontFamily: "'VT323', monospace" }}>
                  <span>Answered:</span>
                  <span className="font-bold">{questionsAnswered}</span>
                </div>
                <div className="flex justify-between items-center text-white" style={{ fontFamily: "'VT323', monospace" }}>
                  <span>Correct:</span>
                  <span className="font-bold text-[#4CAF50]">{correctAnswers}</span>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="wood-texture border-6 border-[#5D4037] p-4 pixel-shadow">
              <h3 className="text-white text-sm mb-3" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '10px' }}>
                Controls
              </h3>
              <div className="space-y-2 text-[#D7CCC8] text-sm" style={{ fontFamily: "'VT323', monospace" }}>
                <p>🖱️ Click block to mine</p>
                <p>❓ Purple = Question</p>
                <p>💎 Deeper = Better</p>
                <p>⛏️ Stay close to mine</p>
              </div>
            </div>

            {/* Legend */}
            <div className="bg-[#2E2E2E] border-6 border-black p-4 pixel-shadow">
              <h3 className="text-white text-sm mb-3" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '10px' }}>
                Block Values
              </h3>
              <div className="space-y-2 text-white text-xs" style={{ fontFamily: "'VT323', monospace" }}>
                <div className="flex justify-between"><span>⬛ Coal</span><span className="text-[#FFD700]">+5</span></div>
                <div className="flex justify-between"><span>⚙️ Iron</span><span className="text-[#FFD700]">+10</span></div>
                <div className="flex justify-between"><span>💰 Gold</span><span className="text-[#FFD700]">+20</span></div>
                <div className="flex justify-between"><span>💎 Diamond</span><span className="text-[#FFD700]">+50</span></div>
                <div className="flex justify-between"><span>❓ Question</span><span className="text-[#9C27B0]">10-50</span></div>
              </div>
            </div>

            <button 
              onClick={handleReset}
              className="w-full bg-[#FF9800] border-4 border-[#E65100] px-4 py-3 text-white pixel-shadow hover:bg-[#FFB74D]"
              style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '10px' }}
            >
              🔄 New Mine
            </button>
          </div>

          {/* Game Grid */}
          <div className="lg:col-span-3">
            <div className="bg-[#87CEEB] border-8 border-[#5D9CEC] p-6 pixel-shadow-lg relative overflow-hidden">
              {/* Clouds */}
              <div className="absolute top-4 left-8 w-24 h-12 bg-white opacity-60 rounded-full blur-sm"></div>
              <div className="absolute top-8 right-12 w-32 h-14 bg-white opacity-60 rounded-full blur-sm"></div>
              
              {/* Grid */}
              <div className="relative bg-[#654321] border-4 border-black p-4">
                <div className="grid grid-cols-9 gap-1 relative">
                  {blocks.map((block) => (
                    <div key={block.id} className="relative">
                      <motion.button
                        onClick={() => handleBlockClick(block)}
                        disabled={block.mined || block.type === 'empty'}
                        className={`
                          w-full aspect-square border-2 border-black pixel-shadow relative overflow-hidden
                          ${getBlockColor(block.type)}
                          ${canMineBlock(block) && !block.mined && block.type !== 'empty' ? 'hover:scale-110 hover:brightness-125 cursor-pointer' : ''}
                          ${block.mined || block.type === 'empty' ? 'opacity-0' : 'opacity-100'}
                          ${selectedBlock?.id === block.id && playerAnimation === 'mining' ? 'animate-pulse' : ''}
                          transition-all duration-200
                        `}
                        whileHover={canMineBlock(block) && !block.mined && block.type !== 'empty' ? { scale: 1.1 } : {}}
                        whileTap={canMineBlock(block) && !block.mined && block.type !== 'empty' ? { scale: 0.95 } : {}}
                      >
                        <div className="text-2xl">
                          {getBlockEmoji(block.type)}
                        </div>
                        
                        {block.type === 'question' && (
                          <div className="absolute top-0 right-0 bg-white w-4 h-4 border border-black flex items-center justify-center text-xs">
                            ❓
                          </div>
                        )}
                        
                        {block.tokens && block.tokens > 0 && block.type !== 'question' && (
                          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-70 text-white text-xs py-0.5" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '8px' }}>
                            +{block.tokens}
                          </div>
                        )}
                      </motion.button>

                      {/* Player */}
                      {playerPos.x === block.x && playerPos.y === block.y && (
                        <motion.div 
                          className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
                          animate={playerAnimation === 'celebrating' ? {
                            scale: [1, 1.3, 1],
                            rotate: [0, 360, 0]
                          } : playerAnimation === 'mining' ? {
                            rotate: [-10, 10, -10, 10, 0]
                          } : {}}
                          transition={{ duration: 0.5 }}
                        >
                          <div className="text-4xl drop-shadow-lg">
                            {getPlayerEmoji()}
                          </div>
                        </motion.div>
                      )}

                      {/* Floating tokens */}
                      <AnimatePresence>
                        {collectingTokens.some(t => t.x === block.x && t.y === block.y) && (
                          <motion.div
                            initial={{ opacity: 1, y: 0, scale: 1 }}
                            animate={{ opacity: 0, y: -50, scale: 1.5 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1 }}
                            className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
                          >
                            <div className="text-2xl font-bold text-[#FFD700]" style={{ fontFamily: "'Press Start 2P', cursive", textShadow: '2px 2px 0 #000' }}>
                              +{collectingTokens.find(t => t.x === block.x && t.y === block.y)?.amount}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>

                {/* Movement Controls */}
                <div className="mt-6 flex justify-center">
                  <div className="grid grid-cols-3 gap-2">
                    <div></div>
                    <button 
                      onClick={() => movePlayer(0, -1)}
                      className="bg-[#4CAF50] border-4 border-[#2E7D32] w-16 h-16 text-2xl pixel-shadow hover:bg-[#66BB6A]"
                    >
                      ⬆️
                    </button>
                    <div></div>
                    <button 
                      onClick={() => movePlayer(-1, 0)}
                      className="bg-[#4CAF50] border-4 border-[#2E7D32] w-16 h-16 text-2xl pixel-shadow hover:bg-[#66BB6A]"
                    >
                      ⬅️
                    </button>
                    <button 
                      onClick={() => movePlayer(0, 1)}
                      className="bg-[#4CAF50] border-4 border-[#2E7D32] w-16 h-16 text-2xl pixel-shadow hover:bg-[#66BB6A]"
                    >
                      ⬇️
                    </button>
                    <button 
                      onClick={() => movePlayer(1, 0)}
                      className="bg-[#4CAF50] border-4 border-[#2E7D32] w-16 h-16 text-2xl pixel-shadow hover:bg-[#66BB6A]"
                    >
                      ➡️
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Question Dialog */}
        <Dialog open={showQuestion} onOpenChange={() => {}}>
          <DialogContent className="max-w-2xl wood-texture border-8 border-[#5D4037]" onInteractOutside={(e) => e.preventDefault()}>
            <DialogHeader>
              <DialogTitle className="text-2xl text-white pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
                Answer to Mine!
              </DialogTitle>
              <DialogDescription className="text-[#D7CCC8] text-lg" style={{ fontFamily: "'VT323', monospace" }}>
                {currentQuestion?.mistakeCategory}
                {currentQuestion && (
                  <span className={`ml-4 px-3 py-1 border-2 ${
                    currentQuestion.difficulty === 'Easy' ? 'bg-[#4CAF50] border-[#2E7D32]' :
                    currentQuestion.difficulty === 'Medium' ? 'bg-[#FF9800] border-[#E65100]' :
                    'bg-[#F44336] border-[#C62828]'
                  } text-white`}>
                    {currentQuestion.difficulty} | +{getDifficultyReward(currentQuestion.difficulty)} tokens
                  </span>
                )}
              </DialogDescription>
            </DialogHeader>
            
            {currentQuestion && (
              <div className="space-y-6">
                <div className="bg-[#D7CCC8] border-4 border-[#8D6E63] p-6">
                  <p className="text-lg text-[#2E2E2E]" style={{ fontFamily: "'VT323', monospace" }}>
                    {currentQuestion.question}
                  </p>
                </div>

                <div className="space-y-3">
                  {currentQuestion.options.map((option, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleAnswer(idx)}
                      className="w-full text-left bg-[#6D4C41] border-4 border-[#5D4037] p-4 text-white hover:bg-[#8D6E63] pixel-shadow hover:pixel-shadow-lg transition-all"
                      style={{ fontFamily: "'VT323', monospace", fontSize: '18px' }}
                    >
                      <span className="font-bold mr-3 text-[#FFD700]" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span>{option}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
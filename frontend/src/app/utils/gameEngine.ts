import { MistakePattern } from './errorAnalyzer';

export interface Block {
  id: string;
  type: 'grass' | 'stone' | 'dirt' | 'wood' | 'error' | 'correct' | 'question';
  x: number;
  y: number;
  mistakeCategory?: string;
  question?: GameQuestion;
}

export interface GameQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  mistakeCategory: string;
  explanation: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface GameState {
  blocks: Block[];
  score: number;
  questionsAnswered: number;
  correctAnswers: number;
  currentQuestion: GameQuestion | null;
  playerPosition: { x: number; y: number };
}

type QuestionTemplate = Omit<GameQuestion, 'id' | 'mistakeCategory'>;

// Questions for mistake categories produced by the backend error-mining
// pipeline (error_taxonomy.py descriptions and judge verdicts).
const BACKEND_ERROR_QUESTIONS: Record<string, QuestionTemplate> = {
  'Off-by-one in loop': {
    question: 'In Python, which loop visits every index of a list `a` exactly once?',
    options: ['for i in range(len(a) + 1)', 'for i in range(len(a))', 'for i in range(1, len(a))', 'for i in range(len(a) - 1)'],
    correctAnswer: 1,
    explanation: 'range(len(a)) yields 0 … len(a)-1, exactly the valid indices.',
    difficulty: 'Easy'
  },
  'Array index out of bounds': {
    question: 'For a list of length n, which index access raises IndexError?',
    options: ['a[0]', 'a[n - 1]', 'a[n]', 'a[-1]'],
    correctAnswer: 2,
    explanation: 'Valid indices are 0 … n-1 (and negatives down to -n); a[n] is past the end.',
    difficulty: 'Easy'
  },
  'Incorrect base case in recursion': {
    question: 'What happens if a recursive function has no reachable base case?',
    options: ['It returns None', 'It recurses until RecursionError', 'Python adds one automatically', 'It runs once'],
    correctAnswer: 1,
    explanation: 'Without a base case the calls never stop, so the recursion limit is exceeded.',
    difficulty: 'Easy'
  },
  'Wrong stack operation order': {
    question: 'A stack is LIFO. After push(1), push(2), pop() — what is on top?',
    options: ['1', '2', 'Nothing', '1 and 2'],
    correctAnswer: 0,
    explanation: 'pop() removes the last pushed item (2), leaving 1 on top.',
    difficulty: 'Easy'
  },
  'Incorrect sorting comparison': {
    question: 'Which key sorts a list of (name, score) pairs by score, highest first?',
    options: ['key=lambda p: p[0]', 'key=lambda p: -p[1]', 'key=lambda p: p[1]', 'key=len'],
    correctAnswer: 1,
    explanation: 'Negating the score makes larger scores sort first.',
    difficulty: 'Medium'
  },
  'Missing null check': {
    question: 'Before reading node.next, what should you check?',
    options: ['node.next is not None', 'node is not None', 'node == 0', 'Nothing'],
    correctAnswer: 1,
    explanation: 'Accessing an attribute on None raises AttributeError, so check the node itself first.',
    difficulty: 'Easy'
  },
  'Nested loop inefficiency': {
    question: 'Two nested loops over n items cost about how much time?',
    options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'],
    correctAnswer: 2,
    explanation: 'Each of n outer iterations runs n inner iterations: n·n = O(n²). Hashing or two pointers often reduce this to O(n).',
    difficulty: 'Medium'
  },
  'Wrong BFS/DFS choice': {
    question: 'Which traversal finds the shortest path in an unweighted graph?',
    options: ['DFS', 'BFS', 'Either', 'Neither'],
    correctAnswer: 1,
    explanation: 'BFS explores level by level, so the first time it reaches a node is via a shortest path.',
    difficulty: 'Medium'
  },
  'Hash collision not handled': {
    question: 'Counting occurrences with a dict, what is the safe update?',
    options: ['d[x] += 1', 'd[x] = 1', 'd[x] = d.get(x, 0) + 1', 'd.add(x)'],
    correctAnswer: 2,
    explanation: 'd.get(x, 0) handles keys that are not in the dict yet.',
    difficulty: 'Easy'
  },
  'Incorrect two-pointer movement': {
    question: 'Sorted array, pair-sum search: the current sum is too small. Which pointer moves?',
    options: ['Right pointer left', 'Left pointer right', 'Both inward', 'Neither'],
    correctAnswer: 1,
    explanation: 'Moving the left pointer right picks a larger value, increasing the sum.',
    difficulty: 'Medium'
  },
  'Window size calculation error': {
    question: 'A window spans indices left … right inclusive. What is its size?',
    options: ['right - left', 'right - left + 1', 'right + left', 'right - left - 1'],
    correctAnswer: 1,
    explanation: 'Both ends are included, so the count is right - left + 1.',
    difficulty: 'Easy'
  },
  'Greedy choice not optimal': {
    question: 'When is a greedy algorithm guaranteed to be correct?',
    options: ['Always', 'When the greedy-choice property holds', 'When the input is sorted', 'Never'],
    correctAnswer: 1,
    explanation: 'Greedy works only when local optimal choices provably lead to a global optimum.',
    difficulty: 'Hard'
  },
  'DP state transition error': {
    question: 'For climbing stairs (1 or 2 steps), what is the transition?',
    options: ['dp[i] = dp[i-1]', 'dp[i] = dp[i-1] + dp[i-2]', 'dp[i] = 2 * dp[i-1]', 'dp[i] = i'],
    correctAnswer: 1,
    explanation: 'You reach step i from step i-1 or i-2, so add both counts.',
    difficulty: 'Medium'
  },
  'Heap property violation': {
    question: "In Python's heapq (a min-heap), where is the smallest element?",
    options: ['heap[-1]', 'heap[0]', 'heap[len(heap)//2]', 'Anywhere'],
    correctAnswer: 1,
    explanation: 'heapq keeps the minimum at index 0.',
    difficulty: 'Medium'
  },
  'Backtracking pruning missing': {
    question: 'What does pruning do in backtracking?',
    options: ['Sorts the input', 'Stops exploring branches that cannot lead to a solution', 'Caches results', 'Adds base cases'],
    correctAnswer: 1,
    explanation: 'Pruning cuts dead branches early and saves a lot of work.',
    difficulty: 'Medium'
  },
  'Memory leak in linked list': {
    question: 'To delete node B in A → B → C, what do you set?',
    options: ['B.next = None', 'A.next = C', 'C.next = A', 'A = None'],
    correctAnswer: 1,
    explanation: 'Linking A directly to C removes B from the list.',
    difficulty: 'Easy'
  },
  'Bit shift direction wrong': {
    question: 'What is 1 << 3?',
    options: ['3', '8', '0', '1/8'],
    correctAnswer: 1,
    explanation: 'Left shift by k multiplies by 2^k: 1 · 8 = 8.',
    difficulty: 'Easy'
  },
  'Binary search bounds incorrect': {
    question: 'With lo, hi = 0, len(a) - 1, which loop condition is correct?',
    options: ['while lo < hi - 1', 'while lo <= hi', 'while lo < len(a)', 'while hi > 0'],
    correctAnswer: 1,
    explanation: 'With an inclusive hi, the range is non-empty while lo <= hi.',
    difficulty: 'Medium'
  },
  'Wrong Answer': {
    question: 'Your program prints a wrong answer. What should you check first?',
    options: ['Rewrite everything', 'Trace the sample input by hand and compare outputs', 'Add more loops', 'Ignore edge cases'],
    correctAnswer: 1,
    explanation: 'Tracing the sample shows exactly where your logic diverges from the expected output.',
    difficulty: 'Easy'
  },
  'Runtime Error': {
    question: 'Which of these commonly causes a runtime error in Python?',
    options: ['A long variable name', 'Indexing past the end of a list', 'Using a for loop', 'Printing a number'],
    correctAnswer: 1,
    explanation: 'IndexError, ZeroDivisionError and ValueError (e.g. bad int() parsing) are typical causes.',
    difficulty: 'Easy'
  },
  'Time Limit Exceeded': {
    question: 'N is up to 10⁵ and your solution is O(N²). What is the fix?',
    options: ['Use a faster computer', 'Find an O(N) or O(N log N) algorithm', 'Add print statements', 'Use recursion'],
    correctAnswer: 1,
    explanation: '10¹⁰ operations is far too slow; use hashing, sorting, prefix sums or two pointers.',
    difficulty: 'Medium'
  }
};

export class GameEngine {
  private static storageKey = 'minecode-game-state';

  static generateQuestionFromMistake(pattern: MistakePattern): GameQuestion {
    const questions: Record<string, Omit<GameQuestion, 'id' | 'mistakeCategory'>> = {
      'Loop Syntax': {
        question: 'What is the correct syntax for a for loop in most C-style languages?',
        options: [
          'for (i = 0, i < n, i++)',
          'for (i = 0; i < n; i++)',
          'for i = 0 to n',
          'for (i in range(n))'
        ],
        correctAnswer: 1,
        explanation: 'The correct syntax uses semicolons to separate initialization, condition, and increment.',
        difficulty: 'Easy'
      },
      'Conditional Syntax': {
        question: 'Which is the correct if statement syntax?',
        options: [
          'if x > 5 { }',
          'if (x > 5) { }',
          'if [x > 5] { }',
          'if x > 5 then { }'
        ],
        correctAnswer: 1,
        explanation: 'Conditions in if statements must be enclosed in parentheses in most languages.',
        difficulty: 'Easy'
      },
      'Array Indexing': {
        question: 'What is the index of the first element in most arrays?',
        options: ['1', '0', '-1', 'null'],
        correctAnswer: 1,
        explanation: 'Arrays are zero-indexed in most programming languages.',
        difficulty: 'Easy'
      },
      'Off-by-One': {
        question: 'To iterate through an array of length n, the loop condition should be:',
        options: [
          'i <= n',
          'i < n',
          'i < n - 1',
          'i <= n - 1'
        ],
        correctAnswer: 1,
        explanation: 'Since arrays are 0-indexed, valid indices are 0 to n-1, so condition is i < n.',
        difficulty: 'Medium'
      },
      'Control Flow': {
        question: 'What happens to code after a return statement in a function?',
        options: [
          'It executes normally',
          'It is never executed',
          'It executes only on error',
          'It depends on the return value'
        ],
        correctAnswer: 1,
        explanation: 'Code after a return statement is unreachable and will never execute.',
        difficulty: 'Medium'
      },
      'Loop Logic': {
        question: 'In a for loop, when should the increment happen?',
        options: [
          'Before the condition check',
          'After each iteration',
          'Before the loop starts',
          'Only when condition is false'
        ],
        correctAnswer: 1,
        explanation: 'The increment happens after each iteration of the loop body.',
        difficulty: 'Medium'
      }
    };

    const questionTemplate =
      questions[pattern.category] || BACKEND_ERROR_QUESTIONS[pattern.category] || questions['Loop Syntax'];
    
    return {
      id: `q-${Date.now()}-${Math.random()}`,
      question: questionTemplate.question,
      options: questionTemplate.options,
      correctAnswer: questionTemplate.correctAnswer,
      mistakeCategory: pattern.category,
      explanation: questionTemplate.explanation,
      difficulty: questionTemplate.difficulty
    };
  }

  static generateQuestionsFromPatterns(patterns: MistakePattern[]): GameQuestion[] {
    const questions: GameQuestion[] = [];
    
    // Generate multiple questions from each pattern based on count
    patterns.forEach(pattern => {
      const questionsPerPattern = Math.min(Math.ceil(pattern.count / 2), 3);
      for (let i = 0; i < questionsPerPattern; i++) {
        questions.push(this.generateQuestionFromMistake(pattern));
      }
    });

    // Shuffle questions
    for (let i = questions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [questions[i], questions[j]] = [questions[j], questions[i]];
    }

    return questions;
  }

  static generateWorld(mistakePatterns: MistakePattern[]): Block[] {
    const blocks: Block[] = [];
    const worldWidth = 20;
    const worldHeight = 15;

    // Generate terrain
    for (let y = 0; y < worldHeight; y++) {
      for (let x = 0; x < worldWidth; x++) {
        let blockType: Block['type'] = 'grass';
        
        if (y > worldHeight - 3) {
          blockType = 'stone';
        } else if (y > worldHeight - 5) {
          blockType = 'dirt';
        } else if (Math.random() > 0.7 && y < worldHeight - 5) {
          blockType = 'wood';
        }

        blocks.push({
          id: `${x}-${y}`,
          type: blockType,
          x,
          y
        });
      }
    }

    // Add error blocks based on mistake patterns
    mistakePatterns.slice(0, 5).forEach((pattern, index) => {
      const x = 3 + index * 3;
      const y = worldHeight - 6;
      
      blocks.push({
        id: `error-${index}`,
        type: 'error',
        x,
        y,
        mistakeCategory: pattern.category
      });

      // Add question block above error
      blocks.push({
        id: `question-${index}`,
        type: 'question',
        x,
        y: y - 1,
        mistakeCategory: pattern.category,
        question: this.generateQuestionFromMistake(pattern)
      });
    });

    return blocks;
  }

  static saveGameState(state: GameState): void {
    localStorage.setItem(this.storageKey, JSON.stringify(state));
  }

  static loadGameState(): GameState | null {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : null;
  }

  static getBlockColor(type: Block['type']): string {
    const colors: Record<Block['type'], string> = {
      grass: '#10b981',
      stone: '#6b7280',
      dirt: '#92400e',
      wood: '#78350f',
      error: '#ef4444',
      correct: '#22c55e',
      question: '#f59e0b'
    };
    return colors[type];
  }
}
import type { BackendError } from '../api/dsa';

export interface CodeError {
  type: 'syntax' | 'logic' | 'runtime' | 'timeout';
  message: string;
  line?: number;
  category: string;
  timestamp: number;
}

export interface MistakePattern {
  category: string;
  count: number;
  examples: string[];
}

export class ErrorAnalyzer {
  private static storageKey = 'coding-mistakes';

  static analyzeCode(code: string, language: string): CodeError[] {
    const errors: CodeError[] = [];

    // Simple error detection patterns
    const errorPatterns = {
      'syntax': [
        { regex: /\bfor\s*\([^;]*\)/, message: 'Missing semicolons in for loop', category: 'Loop Syntax' },
        { regex: /\bif\s*[^(]/, message: 'Missing parentheses in if statement', category: 'Conditional Syntax' },
        { regex: /\)\s*{/, message: 'Missing space before brace', category: 'Code Style' },
      ],
      'logic': [
        { regex: /i\+\+\s*;?\s*i\s*</, message: 'Loop increment before condition check', category: 'Loop Logic' },
        { regex: /return\s+.*;.*return/, message: 'Unreachable code after return', category: 'Control Flow' },
      ]
    };

    // Check for common patterns
    for (const [type, patterns] of Object.entries(errorPatterns)) {
      for (const pattern of patterns) {
        if (pattern.regex.test(code)) {
          errors.push({
            type: type as CodeError['type'],
            message: pattern.message,
            category: pattern.category,
            timestamp: Date.now()
          });
        }
      }
    }

    return errors;
  }

  static recordMistake(error: CodeError): void {
    const mistakes = this.getMistakes();
    mistakes.push(error);
    localStorage.setItem(this.storageKey, JSON.stringify(mistakes));
  }

  /**
   * Record errors diagnosed by the backend error-mining pipeline
   * (error_analysis.errors from POST /api/submit) so MineCode can build
   * questions from them.
   */
  static recordBackendErrors(errors: BackendError[]): CodeError[] {
    const recorded = errors.map((error) => {
      // E000 is the backend's "unknown pattern" fallback: its description is
      // "Test failed: <judge message>", so use the judge message as category.
      const category =
        error.error_id === 'E000'
          ? error.description.replace(/^Test failed:\s*/, '') || 'Wrong Answer'
          : error.description;
      const type: CodeError['type'] =
        category === 'Time Limit Exceeded' ? 'timeout'
        : category === 'Runtime Error' ? 'runtime'
        : error.category === 'syntax' ? 'syntax'
        : 'logic';
      const message = error.context && error.context !== category.toLowerCase()
        ? `${category}: ${error.context}${error.line_number ? ` (line ${error.line_number})` : ''}`
        : category;
      return {
        type,
        message,
        line: error.line_number ?? undefined,
        category,
        timestamp: Date.now(),
      };
    });
    recorded.forEach((mistake) => this.recordMistake(mistake));
    return recorded;
  }

  static getMistakes(): CodeError[] {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) return [];
    try {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  static getMistakePatterns(): MistakePattern[] {
    const mistakes = this.getMistakes();
    const patterns = new Map<string, MistakePattern>();

    mistakes.forEach(mistake => {
      const existing = patterns.get(mistake.category);
      if (existing) {
        existing.count++;
        if (existing.examples.length < 3) {
          existing.examples.push(mistake.message);
        }
      } else {
        patterns.set(mistake.category, {
          category: mistake.category,
          count: 1,
          examples: [mistake.message]
        });
      }
    });

    return Array.from(patterns.values()).sort((a, b) => b.count - a.count);
  }

  static clearMistakes(): void {
    localStorage.removeItem(this.storageKey);
  }
}

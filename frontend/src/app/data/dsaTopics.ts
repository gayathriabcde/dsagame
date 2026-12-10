export interface DSATopic {
  id: string;
  name: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  concepts: string[];
  languages: string[];
}

export const dsaTopics: DSATopic[] = [
  {
    id: 'arrays',
    name: 'Arrays',
    description: 'Learn about arrays, the most fundamental data structure in programming.',
    difficulty: 'Beginner',
    concepts: ['Traversal', 'Insertion', 'Deletion', 'Searching', 'Sorting', 'Two Pointers', 'Sliding Window'],
    languages: ['JavaScript', 'Python', 'Java', 'C++', 'C#', 'Go']
  },
  {
    id: 'strings',
    name: 'Strings',
    description: 'Master string manipulation techniques and pattern matching algorithms.',
    difficulty: 'Beginner',
    concepts: ['String Manipulation', 'Pattern Matching', 'KMP Algorithm', 'Rabin-Karp', 'Palindromes'],
    languages: ['JavaScript', 'Python', 'Java', 'C++', 'C#', 'Go']
  },
  {
    id: 'linked-lists',
    name: 'Linked Lists',
    description: 'Understand linked lists and their various operations.',
    difficulty: 'Beginner',
    concepts: ['Singly Linked List', 'Doubly Linked List', 'Circular Linked List', 'Fast & Slow Pointers', 'Reversal'],
    languages: ['JavaScript', 'Python', 'Java', 'C++', 'C#', 'Go']
  },
  {
    id: 'stacks',
    name: 'Stacks',
    description: 'Learn about LIFO data structure and its applications.',
    difficulty: 'Beginner',
    concepts: ['Push/Pop Operations', 'Expression Evaluation', 'Parentheses Matching', 'Monotonic Stack'],
    languages: ['JavaScript', 'Python', 'Java', 'C++', 'C#', 'Go']
  },
  {
    id: 'queues',
    name: 'Queues',
    description: 'Master FIFO data structure and priority queues.',
    difficulty: 'Beginner',
    concepts: ['Enqueue/Dequeue', 'Circular Queue', 'Priority Queue', 'Deque'],
    languages: ['JavaScript', 'Python', 'Java', 'C++', 'C#', 'Go']
  },
  {
    id: 'trees',
    name: 'Binary Trees',
    description: 'Explore tree data structures and traversal techniques.',
    difficulty: 'Intermediate',
    concepts: ['Tree Traversals', 'BST Operations', 'AVL Trees', 'Tree Construction', 'LCA'],
    languages: ['JavaScript', 'Python', 'Java', 'C++', 'C#', 'Go']
  },
  {
    id: 'graphs',
    name: 'Graphs',
    description: 'Learn graph representations and algorithms.',
    difficulty: 'Intermediate',
    concepts: ['DFS', 'BFS', 'Dijkstra', 'Bellman-Ford', 'Floyd-Warshall', 'MST', 'Topological Sort'],
    languages: ['JavaScript', 'Python', 'Java', 'C++', 'C#', 'Go']
  },
  {
    id: 'dynamic-programming',
    name: 'Dynamic Programming',
    description: 'Master the art of solving complex problems using DP.',
    difficulty: 'Advanced',
    concepts: ['Memoization', 'Tabulation', 'Knapsack', 'LCS', 'LIS', 'Matrix Chain Multiplication'],
    languages: ['JavaScript', 'Python', 'Java', 'C++', 'C#', 'Go']
  },
  {
    id: 'greedy',
    name: 'Greedy Algorithms',
    description: 'Learn greedy approach to problem solving.',
    difficulty: 'Intermediate',
    concepts: ['Activity Selection', 'Huffman Coding', 'Job Sequencing', 'Fractional Knapsack'],
    languages: ['JavaScript', 'Python', 'Java', 'C++', 'C#', 'Go']
  },
  {
    id: 'backtracking',
    name: 'Backtracking',
    description: 'Solve complex constraint satisfaction problems.',
    difficulty: 'Advanced',
    concepts: ['N-Queens', 'Sudoku Solver', 'Subset Sum', 'Permutations', 'Combinations'],
    languages: ['JavaScript', 'Python', 'Java', 'C++', 'C#', 'Go']
  }
];

export const topicContent: Record<string, { theory: string; examples: Record<string, string> }> = {
  'arrays': {
    theory: `# Arrays

An array is a collection of elements stored in contiguous memory locations. It's one of the most fundamental data structures in computer science.

## Key Characteristics:
- **Fixed Size**: In many languages, arrays have a fixed size
- **Indexed Access**: Elements can be accessed using indices (0-based in most languages)
- **Contiguous Memory**: Elements are stored next to each other in memory
- **O(1) Access Time**: Direct access to any element

## Common Operations:
1. **Traversal**: Visiting each element - O(n)
2. **Insertion**: Adding an element - O(n) worst case
3. **Deletion**: Removing an element - O(n) worst case
4. **Search**: Finding an element - O(n) linear, O(log n) if sorted

## Important Techniques:
- **Two Pointers**: Use two pointers moving in the array
- **Sliding Window**: Maintain a window of elements
- **Prefix Sum**: Precompute cumulative sums
- **Kadane's Algorithm**: Maximum subarray sum`,
    examples: {
      'JavaScript': `// Array Declaration and Initialization
let arr = [1, 2, 3, 4, 5];

// Traversal
for (let i = 0; i < arr.length; i++) {
  console.log(arr[i]);
}

// Two Pointers - Find pair with given sum
function findPair(arr, target) {
  let left = 0, right = arr.length - 1;
  
  while (left < right) {
    const sum = arr[left] + arr[right];
    if (sum === target) return [left, right];
    if (sum < target) left++;
    else right--;
  }
  return null;
}

// Sliding Window - Max sum of k consecutive elements
function maxSumSubarray(arr, k) {
  let maxSum = 0, windowSum = 0;
  
  // First window
  for (let i = 0; i < k; i++) {
    windowSum += arr[i];
  }
  maxSum = windowSum;
  
  // Slide the window
  for (let i = k; i < arr.length; i++) {
    windowSum += arr[i] - arr[i - k];
    maxSum = Math.max(maxSum, windowSum);
  }
  return maxSum;
}`,
      'Python': `# Array (List) Declaration and Initialization
arr = [1, 2, 3, 4, 5]

# Traversal
for element in arr:
    print(element)

# Two Pointers - Find pair with given sum
def find_pair(arr, target):
    left, right = 0, len(arr) - 1
    
    while left < right:
        current_sum = arr[left] + arr[right]
        if current_sum == target:
            return [left, right]
        elif current_sum < target:
            left += 1
        else:
            right -= 1
    return None

# Sliding Window - Max sum of k consecutive elements
def max_sum_subarray(arr, k):
    max_sum = window_sum = sum(arr[:k])
    
    for i in range(k, len(arr)):
        window_sum += arr[i] - arr[i - k]
        max_sum = max(max_sum, window_sum)
    
    return max_sum`,
      'Java': `// Array Declaration and Initialization
int[] arr = {1, 2, 3, 4, 5};

// Traversal
for (int i = 0; i < arr.length; i++) {
    System.out.println(arr[i]);
}

// Two Pointers - Find pair with given sum
public static int[] findPair(int[] arr, int target) {
    int left = 0, right = arr.length - 1;
    
    while (left < right) {
        int sum = arr[left] + arr[right];
        if (sum == target) return new int[]{left, right};
        if (sum < target) left++;
        else right--;
    }
    return null;
}

// Sliding Window - Max sum of k consecutive elements
public static int maxSumSubarray(int[] arr, int k) {
    int maxSum = 0, windowSum = 0;
    
    for (int i = 0; i < k; i++) {
        windowSum += arr[i];
    }
    maxSum = windowSum;
    
    for (int i = k; i < arr.length; i++) {
        windowSum += arr[i] - arr[i - k];
        maxSum = Math.max(maxSum, windowSum);
    }
    return maxSum;
}`,
      'C++': `#include <vector>
#include <algorithm>
using namespace std;

// Array Declaration and Initialization
vector<int> arr = {1, 2, 3, 4, 5};

// Traversal
for (int i = 0; i < arr.size(); i++) {
    cout << arr[i] << endl;
}

// Two Pointers - Find pair with given sum
vector<int> findPair(vector<int>& arr, int target) {
    int left = 0, right = arr.size() - 1;
    
    while (left < right) {
        int sum = arr[left] + arr[right];
        if (sum == target) return {left, right};
        if (sum < target) left++;
        else right--;
    }
    return {};
}

// Sliding Window - Max sum of k consecutive elements
int maxSumSubarray(vector<int>& arr, int k) {
    int maxSum = 0, windowSum = 0;
    
    for (int i = 0; i < k; i++) {
        windowSum += arr[i];
    }
    maxSum = windowSum;
    
    for (int i = k; i < arr.size(); i++) {
        windowSum += arr[i] - arr[i - k];
        maxSum = max(maxSum, windowSum);
    }
    return maxSum;
}`
    }
  }
};

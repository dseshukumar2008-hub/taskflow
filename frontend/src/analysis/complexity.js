export const COMPLEXITY_TABLE = {
  'linked-list': [
    { op: 'Insert (at tail with TAIL)', best: 'O(1)', average: 'O(1)', worst: 'O(1)' },
    { op: 'Search by ID', best: 'O(1)', average: 'O(n)', worst: 'O(n)' },
    { op: 'Delete by ID', best: 'O(1)', average: 'O(n)', worst: 'O(n)' },
  ],
  'hash-table': [
    { op: 'Insert (at head)', best: 'O(1)', average: 'O(1)', worst: 'O(1)' },
    { op: 'Search by ID', best: 'O(1)', average: 'O(1 + α)', worst: 'O(n)' },
    { op: 'Delete by ID', best: 'O(1)', average: 'O(1 + α)', worst: 'O(n)' },
  ],
  'max-heap': [
    { op: 'Peek Next (Root)', best: 'O(1)', average: 'O(1)', worst: 'O(1)' },
    { op: 'Insert (Heapify Up)', best: 'O(1)', average: 'O(log n)', worst: 'O(log n)' },
    { op: 'Remove Root (Heapify Down)', best: 'O(log n)', average: 'O(log n)', worst: 'O(log n)' },
  ],
  bst: [
    { op: 'Insert by Deadline', best: 'O(log n)', average: 'O(log n)', worst: 'O(n)' },
    { op: 'Search by Deadline', best: 'O(1)', average: 'O(log n)', worst: 'O(n)' },
    { op: 'Delete by Deadline', best: 'O(log n)', average: 'O(log n)', worst: 'O(n)' },
  ],
};

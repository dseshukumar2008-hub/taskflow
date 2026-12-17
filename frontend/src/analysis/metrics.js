import { formatDeadline } from '../utils/date';

const STRUCTURE_KEY = {
  'linked-list': 'linkedList',
  'hash-table': 'hashTable',
  'max-heap': 'maxHeap',
  bst: 'bst',
};

export function computeMetrics(structure, state, lastOperation) {
  const s = state?.structures;
  const key = STRUCTURE_KEY[structure];
  const stepsForStructure = (lastOperation?.steps || []).filter((st) => st.structure === key).length;

  const common = [
    { label: 'Node Count', value: state?.tasks?.length ?? 0 },
    { label: 'Last Operation', value: lastOperation ? `${lastOperation.type} (${lastOperation.result})` : 'None' },
    { label: 'Steps Taken', value: stepsForStructure },
  ];

  if (!s) return { common, specific: [], warning: null };

  if (structure === 'linked-list') {
    const nodes = s.linkedList?.nodes || [];
    const ascending = nodes.every((n, i) => i === 0 || nodes[i - 1].task.id < n.task.id);
    return {
      common,
      specific: [
        { label: 'HEAD ID', value: s.linkedList?.head !== null ? `#${s.linkedList.head}` : 'NULL' },
        { label: 'TAIL ID', value: s.linkedList?.tail !== null ? `#${s.linkedList.tail}` : 'NULL' },
        { label: 'Matches Creation Order', value: ascending ? 'Yes' : 'No' },
      ],
      warning: null,
    };
  }

  if (structure === 'hash-table') {
    const buckets = s.hashTable?.buckets || [];
    const emptyBuckets = buckets.filter((b) => b.chain.length === 0).length;
    const longestChain = buckets.reduce((m, b) => Math.max(m, b.chain.length), 0);
    return {
      common,
      specific: [
        { label: 'Table Size', value: s.hashTable?.size ?? 10 },
        { label: 'Load Factor', value: (s.hashTable?.loadFactor ?? 0).toFixed(2) },
        { label: 'Empty Buckets', value: emptyBuckets },
        { label: 'Longest Chain', value: longestChain },
      ],
      warning: null,
    };
  }

  if (structure === 'max-heap') {
    const arr = s.maxHeap?.array || [];
    const height = arr.length > 0 ? Math.floor(Math.log2(arr.length)) + 1 : 0;
    const root = arr[0];
    return {
      common,
      specific: [
        { label: 'Next Task (Root)', value: root ? `#${root.id} ${root.title}` : 'Empty' },
        { label: 'Array Size', value: arr.length },
        { label: 'Heap Height', value: height },
        { label: 'Tie-Breaker', value: 'Earlier deadline' },
      ],
      warning: null,
    };
  }

  // BST
  const nodes = s.bst?.nodes || [];
  const byId = new Map(nodes.map((n) => [n.task.id, n]));
  let leaves = 0;
  function getHeight(id) {
    if (id === null || id === undefined) return 0;
    const n = byId.get(id);
    if (!n) return 0;
    if (n.left === null && n.right === null) leaves += 1;
    return 1 + Math.max(getHeight(n.left), getHeight(n.right));
  }
  const height = getHeight(s.bst?.root);
  const skewed = nodes.length > 2 && height === nodes.length;

  return {
    common,
    specific: [
      { label: 'Root ID', value: s.bst?.root !== null ? `#${s.bst.root}` : 'NULL' },
      { label: 'Tree Height', value: height },
      { label: 'Leaf Nodes', value: leaves },
      { label: 'Duplicate Policy', value: 'Equal → right' },
    ],
    warning: skewed ? `Tree is degenerate (height ${height} = ${nodes.length} nodes): operations are O(n).` : null,
    inorderSample: nodes.slice(0, 5).map((n) => formatDeadline(n.task.deadline)).join(', '),
  };
}

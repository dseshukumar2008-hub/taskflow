import { formatDeadline } from '../utils/date';

const PRIORITY_COLOR = {
  3: 'var(--priority-high)',
  2: 'var(--priority-medium)',
  1: 'var(--priority-low)',
};

export default function BSTDiagram({ bst, highlightIds = [], showInorder = false, onSelectTask, compact = false }) {
  const rawNodes = bst?.nodes || [];
  if (!bst?.root || rawNodes.length === 0) {
    return <span className="mono" style={{ fontSize: 13, color: 'var(--text-muted)' }}>BST is empty (NULL)</span>;
  }

  const byId = new Map(rawNodes.map((n) => [n.task.id, n]));
  const positioned = [];
  const edges = [];
  let rank = 0;

  function assignLayout(id, depth) {
    if (id === null || id === undefined) return null;
    const node = byId.get(id);
    if (!node) return null;

    const leftPos = assignLayout(node.left, depth + 1);
    const myRank = rank++;
    const rightPos = assignLayout(node.right, depth + 1);

    const item = { task: node.task, rank: myRank, depth };
    positioned.push(item);

    if (leftPos) edges.push({ from: item, to: leftPos, side: 'L' });
    if (rightPos) edges.push({ from: item, to: rightPos, side: 'R' });
    return item;
  }

  assignLayout(bst.root, 0);

  const count = Math.max(1, positioned.length);
  const width = compact ? 440 : Math.max(820, count * 100);
  const maxDepth = Math.max(...positioned.map((n) => n.depth)) + 1;
  const levelHeight = compact ? 64 : Math.max(96, Math.floor(320 / Math.max(1, maxDepth)));
  const height = Math.max(compact ? 180 : 340, maxDepth * levelHeight + 56);
  const radius = compact ? 20 : 28;

  const coord = (n) => ({
    x: ((n.rank + 0.5) / count) * (width - 40) + 20,
    y: 42 + n.depth * levelHeight,
  });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
      {edges.map((e, i) => {
        const p1 = coord(e.from);
        const p2 = coord(e.to);
        const midY = (p1.y + p2.y) / 2;
        return (
          <g key={i}>
            <path
              d={`M ${p1.x} ${p1.y + radius} C ${p1.x} ${midY}, ${p2.x} ${midY}, ${p2.x} ${p2.y - radius}`}
              fill="none"
              stroke="#64748b"
              strokeWidth="1.5"
            />
            <text x={(p1.x + p2.x) / 2} y={midY - 4} textAnchor="middle" fill="#6b7280" fontSize="9" fontWeight="600">
              {e.side}
            </text>
          </g>
        );
      })}

      {positioned.map((n) => {
        const { x, y } = coord(n);
        const isHighlighted = highlightIds.includes(n.task.id);
        const stroke = isHighlighted ? 'var(--accent)' : (PRIORITY_COLOR[n.task.priority] || '#1e293b');
        const isRoot = n.task.id === bst.root;

        return (
          <g
            key={n.task.id}
            onClick={() => onSelectTask && onSelectTask(n.task)}
            style={{ cursor: onSelectTask ? 'pointer' : 'default' }}
          >
            <title>{`#${n.task.id} ${n.task.title} | Due ${formatDeadline(n.task.deadline)}`}</title>
            <circle
              cx={x}
              cy={y}
              r={radius}
              fill={isHighlighted ? 'var(--accent)' : 'var(--node-bg)'}
              stroke={stroke}
              strokeWidth={3}
            />
            <text x={x} y={y - 2} textAnchor="middle" fill="#ffffff" fontSize={compact ? 10 : 11} fontWeight="700">
              #{n.task.id}
            </text>
            <text x={x} y={y + 11} textAnchor="middle" fill="#cbd5e1" fontSize={compact ? 7.5 : 8.5}>
              {formatDeadline(n.task.deadline).slice(0, 5)}
            </text>
            {isRoot && (
              <text x={x} y={y - radius - 6} textAnchor="middle" fill="var(--accent)" fontSize="9" fontWeight="700">
                ROOT
              </text>
            )}
            {showInorder && (
              <text x={x + radius + 6} y={y + 4} fill="var(--accent)" fontSize="10" fontWeight="700">
                {n.rank + 1}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

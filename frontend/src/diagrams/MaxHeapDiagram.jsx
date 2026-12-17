import { formatDeadline } from '../utils/date';

const PRIORITY_COLOR = {
  3: 'var(--priority-high)',
  2: 'var(--priority-medium)',
  1: 'var(--priority-low)',
};

export default function MaxHeapDiagram({ maxHeap, highlightIds = [], onSelectTask, compact = false }) {
  const array = maxHeap?.array || [];
  if (array.length === 0) {
    return <span className="mono" style={{ fontSize: 13, color: 'var(--text-muted)' }}>Heap is empty (NULL)</span>;
  }

  const width = compact ? 420 : 820;
  const depth = Math.floor(Math.log2(array.length)) + 1;
  const levelHeight = compact ? 64 : Math.max(96, Math.floor(320 / Math.max(1, depth)));
  const height = Math.max(compact ? 170 : 340, depth * levelHeight + 48);
  const radius = compact ? 20 : 28;

  const positions = array.map((_, idx) => {
    const level = Math.floor(Math.log2(idx + 1));
    const levelStart = Math.pow(2, level) - 1;
    const posInLevel = idx - levelStart;
    const nodesInLevel = Math.pow(2, level);
    return {
      x: ((posInLevel + 0.5) / nodesInLevel) * width,
      y: 40 + level * levelHeight,
    };
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, width: '100%' }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
        {array.map((_, idx) => {
          if (idx === 0) return null;
          const parent = Math.floor((idx - 1) / 2);
          const p1 = positions[parent];
          const p2 = positions[idx];
          const midY = (p1.y + p2.y) / 2;
          return (
            <path
              key={`edge-${idx}`}
              d={`M ${p1.x} ${p1.y + radius} C ${p1.x} ${midY}, ${p2.x} ${midY}, ${p2.x} ${p2.y - radius}`}
              fill="none"
              stroke="#64748b"
              strokeWidth="1.5"
            />
          );
        })}

        {array.map((task, idx) => {
          const { x, y } = positions[idx];
          const isHighlighted = highlightIds.includes(task.id);
          const stroke = isHighlighted ? 'var(--accent)' : (PRIORITY_COLOR[task.priority] || '#1e293b');
          return (
            <g
              key={task.id}
              onClick={() => onSelectTask && onSelectTask(task)}
              style={{ cursor: onSelectTask ? 'pointer' : 'default' }}
            >
              <title>{`#${task.id} ${task.title} | Priority ${task.priority} | Due ${formatDeadline(task.deadline)}`}</title>
              <circle
                cx={x}
                cy={y}
                r={radius}
                fill={isHighlighted ? 'var(--accent)' : 'var(--node-bg)'}
                stroke={stroke}
                strokeWidth={3}
              />
              <text x={x} y={y - 1} textAnchor="middle" fill="#ffffff" fontSize={compact ? 10 : 12} fontWeight="700">
                #{task.id}
              </text>
              <text x={x} y={y + 12} textAnchor="middle" fill="#cbd5e1" fontSize={compact ? 8 : 9}>
                P{task.priority}
              </text>
              {idx === 0 && (
                <text x={x} y={y - radius - 6} textAnchor="middle" fill="var(--accent)" fontSize="9" fontWeight="700">
                  NEXT
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Array representation */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
        {array.map((task, idx) => (
          <div key={task.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div
              className="mono"
              style={{
                padding: '3px 8px',
                borderRadius: 4,
                border: idx === 0 ? '1px solid var(--accent)' : '1px solid var(--border-strong)',
                background: idx === 0 ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              #{task.id}
            </div>
            <span className="mono" style={{ fontSize: 10, color: 'var(--text-muted)' }}>[{idx}]</span>
          </div>
        ))}
      </div>
    </div>
  );
}

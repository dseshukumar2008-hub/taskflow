import { formatDeadline } from '../utils/date';

const PRIORITY_COLOR = {
  3: 'var(--priority-high)',
  2: 'var(--priority-medium)',
  1: 'var(--priority-low)',
};

export default function HashTableDiagram({ hashTable, highlightIds = [], highlightBucket = null, onSelectTask }) {
  const buckets = hashTable?.buckets || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%', maxWidth: 560 }}>
      <div className="mono" style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
        hash(id) = {hashTable?.hashFunction || 'id % 10'} · {hashTable?.collision || 'separate chaining'}
      </div>

      {buckets.map((b) => {
        const isCollision = b.chain.length > 1;
        const isBucketActive = b.index === highlightBucket;

        return (
          <div key={b.index} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              className="mono"
              style={{
                width: 34,
                height: 28,
                borderRadius: 6,
                border: isBucketActive ? '2px solid var(--accent)' : '1px solid var(--border-strong)',
                background: isBucketActive ? 'var(--accent-soft)' : 'var(--bg-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              [{b.index}]
            </div>

            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>→</span>

            {b.chain.length === 0 ? (
              <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>NULL</span>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                {b.chain.map((task, idx) => {
                  const isHighlighted = highlightIds.includes(task.id);
                  const borderColor = isHighlighted ? 'var(--accent)' : (PRIORITY_COLOR[task.priority] || 'var(--node-bg)');
                  return (
                    <div key={task.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {idx > 0 && <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>→</span>}
                      <button
                        type="button"
                        onClick={() => onSelectTask && onSelectTask(task)}
                        title={`#${task.id} ${task.title} | Due ${formatDeadline(task.deadline)}`}
                        className="mono"
                        style={{
                          padding: '3px 9px',
                          borderRadius: 999,
                          border: `2px solid ${borderColor}`,
                          background: isHighlighted ? 'var(--accent)' : 'var(--node-bg)',
                          color: '#ffffff',
                          fontSize: 11,
                          fontWeight: 600,
                          cursor: onSelectTask ? 'pointer' : 'default',
                        }}
                      >
                        #{task.id}
                      </button>
                    </div>
                  );
                })}
                <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>→ NULL</span>
                {isCollision && (
                  <span style={{ fontSize: 10, fontWeight: 600, padding: '1px 6px', borderRadius: 4, background: 'var(--priority-medium-bg)', color: '#b45309', border: '1px solid #fde68a' }}>
                    collision
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

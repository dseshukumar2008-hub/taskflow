import { formatDeadline } from '../utils/date';

const PRIORITY_COLOR = {
  3: 'var(--priority-high)',
  2: 'var(--priority-medium)',
  1: 'var(--priority-low)',
};

export default function LinkedListDiagram({ linkedList, highlightIds = [], onSelectTask, compact = false }) {
  const nodes = linkedList?.nodes || [];
  if (nodes.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: 13 }}>
        <div className="mono">HEAD → NULL</div>
        <div className="mono" style={{ fontSize: 11 }}>TAIL = NULL</div>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', maxWidth: '100%', padding: '8px 4px', display: 'flex', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', flexWrap: 'wrap', gap: 10, rowGap: 20, paddingBottom: 22, maxWidth: '100%' }}>
      <span className="mono" style={{ fontSize: 11, fontWeight: 700, padding: '4px 8px', border: '1px dashed var(--border-strong)', borderRadius: 6, marginTop: 8 }}>
        HEAD
      </span>

      {nodes.map(({ task, next }, idx) => {
        const isHighlighted = highlightIds.includes(task.id);
        const isTail = task.id === linkedList.tail || idx === nodes.length - 1;
        const borderColor = isHighlighted ? 'var(--accent)' : (PRIORITY_COLOR[task.priority] || 'var(--node-bg)');
        const titleTrunc = task.title.length > 14 ? `${task.title.slice(0, 14)}…` : task.title;

        return (
          <div key={task.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <span style={{ color: 'var(--text-muted)', marginTop: 10 }}>→</span>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => onSelectTask && onSelectTask(task)}
                title={`#${task.id} ${task.title} | Priority ${task.priority} | Due ${formatDeadline(task.deadline)}`}
                style={{
                  display: 'flex',
                  alignItems: 'stretch',
                  padding: 0,
                  borderRadius: 8,
                  border: `2px solid ${borderColor}`,
                  background: isHighlighted ? 'var(--accent)' : 'var(--node-bg)',
                  color: '#ffffff',
                  cursor: onSelectTask ? 'pointer' : 'default',
                  overflow: 'hidden',
                }}
              >
                <div style={{ padding: compact ? '5px 8px' : '7px 10px', textAlign: 'left' }}>
                  <div className="mono" style={{ fontSize: 11, fontWeight: 700 }}>#{task.id}</div>
                  {!compact && <div style={{ fontSize: 11 }}>{titleTrunc}</div>}
                  {!compact && <div className="mono" style={{ fontSize: 10, opacity: 0.8 }}>{formatDeadline(task.deadline)}</div>}
                </div>
                <div className="mono" style={{ padding: '6px 8px', borderLeft: '1px solid rgba(255,255,255,0.2)', fontSize: 10, display: 'flex', alignItems: 'center' }}>
                  {next !== null ? `#${next}` : 'NULL'}
                </div>
              </button>

              {isTail && (
                <div className="mono" style={{ marginTop: 4, fontSize: 10, fontWeight: 700, color: 'var(--accent)', textAlign: 'center' }}>
                  <div>↑</div>
                  <div style={{ padding: '1px 6px', border: '1px dashed var(--accent)', borderRadius: 4, background: 'var(--accent-soft)' }}>
                    TAIL
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}

      <span style={{ color: 'var(--text-muted)', marginTop: 10 }}>→</span>
      <span className="mono" style={{ fontSize: 11, fontWeight: 700, padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 6, background: 'var(--bg-subtle)', marginTop: 8 }}>
        NULL
      </span>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Calendar, Check, CheckCircle2 } from 'lucide-react';
import { createTasksApi } from '../api/tasks';
import { useDataSource } from '../state/DataSourceContext';
import { formatDeadline } from '../utils/date';

const PRIORITY_META = {
  3: { label: 'High', color: 'var(--priority-high)', bg: 'var(--priority-high-bg)', text: 'var(--priority-high-text)' },
  2: { label: 'Medium', color: 'var(--priority-medium)', bg: 'var(--priority-medium-bg)', text: 'var(--priority-medium-text)' },
  1: { label: 'Low', color: 'var(--priority-low)', bg: 'var(--priority-low-bg)', text: 'var(--priority-low-text)' },
};

export default function History() {
  const { mode } = useDataSource();
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const api = createTasksApi(mode === 'lab' ? '/api/lab' : '/api');
    api.getHistory()
      .then((res) => setTasks(Array.isArray(res) ? res : []))
      .catch((err) => setError(err.message));
  }, [mode]);

  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <CheckCircle2 size={18} color="var(--priority-low)" />
        <h1 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>Completed Tasks ({tasks.length})</h1>
      </div>

      {error && (
        <div style={{ padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: 'var(--priority-high-bg)', color: 'var(--priority-high-text)', fontSize: 13, marginBottom: 12 }}>
          {error}
        </div>
      )}

      {!error && tasks.length === 0 ? (
        <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>No completed tasks yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {tasks.map((t) => {
            const p = PRIORITY_META[t.priority] || PRIORITY_META[2];
            return (
              <div
                key={t.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  borderLeft: `4px solid ${p.color}`,
                  background: '#ffffff',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                    {t.title}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 4, fontSize: 12, color: 'var(--text-muted)' }}>
                    <span className="mono">#{t.id}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Calendar size={12} />
                      <span>{formatDeadline(t.deadline)}</span>
                    </span>
                    <span
                      style={{
                        padding: '1px 8px',
                        borderRadius: 999,
                        background: p.bg,
                        color: p.text,
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      {p.label}
                    </span>
                  </div>
                </div>

                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '4px 10px',
                    borderRadius: 999,
                    background: 'var(--priority-low-bg)',
                    color: 'var(--priority-low-text)',
                    fontSize: 12,
                    fontWeight: 600,
                    flexShrink: 0,
                  }}
                >
                  <Check size={13} />
                  <span>Completed</span>
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Check, ListTodo } from 'lucide-react';
import { createTasksApi } from '../api/tasks';
import { useDataSource } from '../state/DataSourceContext';
import { useTaskFlow } from '../state/useTaskFlow';
import { formatDeadline, isOverdue } from '../utils/date';

const PRIORITY_META = {
  3: { label: 'High', bg: 'var(--priority-high-bg)', text: 'var(--priority-high-text)' },
  2: { label: 'Medium', bg: 'var(--priority-medium-bg)', text: 'var(--priority-medium-text)' },
  1: { label: 'Low', bg: 'var(--priority-low-bg)', text: 'var(--priority-low-text)' },
};

export default function Tasks() {
  const { mode } = useDataSource();
  const { state, loading, completeTask } = useTaskFlow();
  const [filter, setFilter] = useState('all');
  const [completedTasks, setCompletedTasks] = useState([]);

  useEffect(() => {
    const api = createTasksApi(mode === 'lab' ? '/api/lab' : '/api');
    api.getHistory()
      .then((res) => setCompletedTasks(Array.isArray(res) ? res : []))
      .catch(() => setCompletedTasks([]));
  }, [mode, state]);

  const pendingTasks = state?.tasks || [];
  const allTasks = [...pendingTasks, ...completedTasks];
  const visibleTasks =
    filter === 'pending' ? pendingTasks : filter === 'completed' ? completedTasks : allTasks;

  return (
    <div className="card" style={{ width: '100%', padding: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <div style={{ width: 32, height: 32, borderRadius: 'var(--radius-sm)', background: 'var(--accent-soft)', color: 'var(--accent-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ListTodo size={17} />
        </div>
        <h1 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>All Tasks</h1>
        <span className="mono" style={{ padding: '2px 9px', borderRadius: 999, background: 'var(--bg-muted)', color: 'var(--text-secondary)', fontSize: 12, fontWeight: 600 }}>
          {allTasks.length}
        </span>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid var(--border)', marginBottom: 18 }}>
        {[
          { id: 'all', label: 'All', count: allTasks.length },
          { id: 'pending', label: 'Pending', count: pendingTasks.length },
          { id: 'completed', label: 'Completed', count: completedTasks.length },
        ].map((t) => {
          const active = filter === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 2px',
                background: 'transparent',
                border: 'none',
                borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent',
                color: active ? 'var(--accent-text)' : 'var(--text-muted)',
                fontWeight: active ? 600 : 500,
                fontSize: 13.5,
                cursor: 'pointer',
              }}
            >
              <span>{t.label}</span>
              <span
                className="mono"
                style={{
                  padding: '1px 7px',
                  borderRadius: 999,
                  fontSize: 11,
                  background: active ? 'var(--accent-soft)' : 'var(--bg-muted)',
                  color: active ? 'var(--accent-text)' : 'var(--text-muted)',
                }}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {visibleTasks.length === 0 ? (
        <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>No tasks in this view.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', background: 'var(--bg-subtle)', fontSize: 12 }}>
                <th style={{ padding: '11px 14px', fontWeight: 600 }}>ID</th>
                <th style={{ padding: '11px 14px', fontWeight: 600 }}>Task Title</th>
                <th style={{ padding: '11px 14px', fontWeight: 600 }}>Priority</th>
                <th style={{ padding: '11px 14px', fontWeight: 600 }}>Deadline</th>
                <th style={{ padding: '11px 14px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '11px 14px', fontWeight: 600, textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleTasks.map((t) => {
                const p = PRIORITY_META[t.priority] || PRIORITY_META[2];
                const isCompleted = Boolean(t.completed);
                const overdue = !isCompleted && isOverdue(t.deadline, state?.today);

                return (
                  <tr key={t.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td className="mono" style={{ padding: '13px 14px', fontWeight: 700, color: 'var(--accent-text)', whiteSpace: 'nowrap' }}>
                      #{t.id}
                    </td>
                    <td style={{ padding: '13px 14px', fontWeight: 500, color: 'var(--text-primary)' }}>
                      {t.title}
                    </td>
                    <td style={{ padding: '13px 14px', whiteSpace: 'nowrap' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 999, background: p.bg, color: p.text, fontSize: 11.5, fontWeight: 600 }}>
                        {p.label}
                      </span>
                    </td>
                    <td className="mono" style={{ padding: '13px 14px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      {formatDeadline(t.deadline)}
                    </td>
                    <td style={{ padding: '13px 14px', whiteSpace: 'nowrap' }}>
                      {isCompleted ? (
                        <span style={{ padding: '3px 10px', borderRadius: 999, background: 'var(--priority-low-bg)', color: 'var(--priority-low-text)', fontSize: 11.5, fontWeight: 600 }}>
                          Completed
                        </span>
                      ) : overdue ? (
                        <span style={{ padding: '3px 10px', borderRadius: 999, background: 'var(--priority-high-bg)', color: 'var(--priority-high-text)', fontSize: 11.5, fontWeight: 600 }}>
                          Overdue
                        </span>
                      ) : (
                        <span style={{ padding: '3px 10px', borderRadius: 999, background: 'var(--bg-muted)', color: 'var(--text-secondary)', fontSize: 11.5, fontWeight: 600 }}>
                          Pending
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '13px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      {!isCompleted && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          disabled={loading}
                          onClick={() => completeTask(t.id)}
                          style={{ background: 'var(--accent-soft)', color: 'var(--accent-text)', borderColor: '#ddd6fe' }}
                        >
                          <Check size={13} />
                          <span>Complete</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

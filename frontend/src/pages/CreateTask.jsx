import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Plus, SquareCheck } from 'lucide-react';
import { useTaskFlow } from '../state/useTaskFlow';

const PRIORITIES = [
  { value: 3, label: 'High', bg: 'var(--priority-high-bg)', text: 'var(--priority-high-text)', border: '#fca5a5' },
  { value: 2, label: 'Medium', bg: 'var(--priority-medium-bg)', text: 'var(--priority-medium-text)', border: '#fcd34d' },
  { value: 1, label: 'Low', bg: 'var(--priority-low-bg)', text: 'var(--priority-low-text)', border: '#6ee7b7' },
];

export default function CreateTask() {
  const navigate = useNavigate();
  const { createTask, loading } = useTaskFlow();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState(3);
  const [deadline, setDeadline] = useState('2026-12-20');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Task title is required.');
      return;
    }
    if (trimmed.length >= 80) {
      setError('Task title must be under 80 characters.');
      return;
    }
    if (!deadline) {
      setError('Please select a deadline.');
      return;
    }
    setError('');
    try {
      await createTask({ title: trimmed, priority: Number(priority), deadline });
      navigate('/');
    } catch (err) {
      setError(err.message || 'Failed to save task.');
    }
  }

  return (
    <div className="card" style={{ width: '88%', maxWidth: 1180, margin: '0 auto', padding: 32 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
        <div style={{ width: 32, height: 32, borderRadius: 'var(--radius-sm)', background: 'var(--accent-soft)', color: 'var(--accent-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <SquareCheck size={17} />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>Create Task</h1>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
            Add a new task to SQLite and all four C++ data structures.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="ct-title" style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' }}>
            Task Title
          </label>
          <input
            id="ct-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Complete DSA Assignment"
            disabled={loading}
            style={{ height: 40, padding: '0 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 14 }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' }}>Priority</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {PRIORITIES.map((p) => {
                const selected = priority === p.value;
                return (
                  <button
                    key={p.value}
                    type="button"
                    disabled={loading}
                    onClick={() => setPriority(p.value)}
                    style={{
                      height: 40,
                      borderRadius: 'var(--radius-sm)',
                      border: `1.5px solid ${selected ? p.border : 'var(--border)'}`,
                      background: selected ? p.bg : '#ffffff',
                      color: selected ? p.text : 'var(--text-secondary)',
                      fontSize: 13,
                      fontWeight: selected ? 600 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label htmlFor="ct-deadline" style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Calendar size={13} />
              <span>Deadline</span>
            </label>
            <input
              id="ct-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              disabled={loading}
              style={{ height: 40, padding: '0 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 14 }}
            />
          </div>
        </div>

        {error && (
          <div style={{ padding: '9px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--priority-high-bg)', border: '1px solid #fecaca', color: 'var(--priority-high-text)', fontSize: 13 }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, paddingTop: 6 }}>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ height: 38, padding: '0 18px' }}>
            <Plus size={15} />
            <span>Save Task</span>
          </button>
          <button type="button" className="btn" onClick={() => navigate('/')} style={{ height: 38, padding: '0 16px' }}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

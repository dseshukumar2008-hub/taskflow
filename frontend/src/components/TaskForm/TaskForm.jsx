import { useState } from 'react';
import { Plus } from 'lucide-react';
import { parseInputDate } from '../../utils/date';

export default function TaskForm({ onSubmit, disabled = false }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState(3);
  const [deadlineInput, setDeadlineInput] = useState('20/12/2026');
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
    const deadline = parseInputDate(deadlineInput);
    if (!deadline) {
      setError('Enter a valid calendar date in DD/MM/YYYY format.');
      return;
    }
    setError('');
    try {
      await onSubmit({ title: trimmed, priority: Number(priority), deadline });
      setTitle('');
    } catch (err) {
      setError(err.message || 'Failed to save task.');
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 10, alignItems: 'end' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label htmlFor="tf-title" style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>
            Task Title
          </label>
          <input
            id="tf-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Complete DSA"
            disabled={disabled}
            style={{ height: 34, padding: '0 10px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 13 }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label htmlFor="tf-priority" style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>
            Priority
          </label>
          <select
            id="tf-priority"
            value={priority}
            onChange={(e) => setPriority(Number(e.target.value))}
            disabled={disabled}
            style={{ height: 34, padding: '0 8px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 13, background: '#fff' }}
          >
            <option value={3}>High (3)</option>
            <option value={2}>Medium (2)</option>
            <option value={1}>Low (1)</option>
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label htmlFor="tf-deadline" style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>
            Deadline (DD/MM/YYYY)
          </label>
          <input
            id="tf-deadline"
            value={deadlineInput}
            onChange={(e) => setDeadlineInput(e.target.value)}
            placeholder="20/12/2026"
            maxLength={10}
            disabled={disabled}
            style={{ height: 34, padding: '0 10px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 13 }}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={disabled}>
          <Plus size={14} />
          <span>Save Task</span>
        </button>
      </div>

      {error && (
        <div style={{ padding: '7px 10px', borderRadius: 'var(--radius-sm)', background: 'var(--priority-high-bg)', border: '1px solid #fecaca', color: '#991b1b', fontSize: 12 }}>
          {error}
        </div>
      )}
    </form>
  );
}

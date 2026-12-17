import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Check,
  ChevronRight,
  GitBranch,
  Hash,
  Layers,
  Link2,
  Plus,
  SquareCheck,
} from 'lucide-react';
import { createTasksApi } from '../api/tasks';
import { useDataSource } from '../state/DataSourceContext';
import { useTaskFlow } from '../state/useTaskFlow';
import { formatDeadline, isOverdue } from '../utils/date';

const PRIORITY_META = {
  3: { label: 'High', color: 'var(--priority-high)', bg: 'var(--priority-high-bg)', text: 'var(--priority-high-text)' },
  2: { label: 'Medium', color: 'var(--priority-medium)', bg: 'var(--priority-medium-bg)', text: 'var(--priority-medium-text)' },
  1: { label: 'Low', color: 'var(--priority-low)', bg: 'var(--priority-low-bg)', text: 'var(--priority-low-text)' },
};

const DSA_TILES = [
  { label: 'Linked List', to: '/visualizer/linked-list', icon: Link2, bg: '#eff6ff', color: '#2563eb' },
  { label: 'Hash Table', to: '/visualizer/hash-table', icon: Hash, bg: '#ecfdf5', color: '#059669' },
  { label: 'Max Heap', to: '/visualizer/max-heap', icon: Layers, bg: '#fffbeb', color: '#d97706' },
  { label: 'BST', to: '/visualizer/bst', icon: GitBranch, bg: '#f5f3ff', color: '#7c3aed' },
];

export default function Home() {
  const { mode } = useDataSource();
  const { state, loading, completeTask } = useTaskFlow();
  const [tab, setTab] = useState('pending');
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
    tab === 'pending' ? pendingTasks : tab === 'completed' ? completedTasks : allTasks;

  const upcoming = pendingTasks.slice(0, 4);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 330px', gap: 20, alignItems: 'start' }}>
      {/* Left Column: My Tasks */}
      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <SquareCheck size={18} color="var(--accent)" />
            <h1 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>My Tasks</h1>
          </div>
          <Link to="/create" className="btn btn-primary">
            <Plus size={15} />
            <span>Create Task</span>
          </Link>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 20, borderBottom: '1px solid var(--border)', marginBottom: 16 }}>
          {[
            { id: 'pending', label: `Pending (${pendingTasks.length})` },
            { id: 'completed', label: `Completed (${completedTasks.length})` },
            { id: 'all', label: `All (${allTasks.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              style={{
                padding: '8px 2px',
                background: 'transparent',
                border: 'none',
                borderBottom: tab === t.id ? '2px solid var(--accent)' : '2px solid transparent',
                color: tab === t.id ? 'var(--accent-text)' : 'var(--text-muted)',
                fontWeight: tab === t.id ? 600 : 500,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Task Cards */}
        {visibleTasks.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
            No tasks in this view.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {visibleTasks.map((t) => {
              const p = PRIORITY_META[t.priority] || PRIORITY_META[2];
              const isCompleted = Boolean(t.completed);
              return (
                <div
                  key={t.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)',
                    borderLeft: `4px solid ${p.color}`,
                    background: '#ffffff',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <input
                      type="checkbox"
                      checked={isCompleted}
                      disabled={isCompleted || loading}
                      onChange={() => completeTask(t.id)}
                      aria-label={`Complete task #${t.id}`}
                      style={{ width: 16, height: 16, accentColor: 'var(--accent)', cursor: isCompleted ? 'default' : 'pointer' }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', textDecoration: isCompleted ? 'line-through' : 'none' }}>
                        {t.title}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4, fontSize: 12, color: 'var(--text-muted)' }}>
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
                        {!isCompleted && isOverdue(t.deadline, state?.today) && (
                          <span
                            style={{
                              padding: '1px 8px',
                              borderRadius: 999,
                              background: 'var(--priority-high-bg)',
                              color: 'var(--priority-high-text)',
                              fontSize: 11,
                              fontWeight: 600,
                            }}
                          >
                            Overdue
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {!isCompleted && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={loading}
                      onClick={() => completeTask(t.id)}
                      style={{
                        background: 'var(--accent-soft)',
                        color: 'var(--accent-text)',
                        borderColor: '#ddd6fe',
                        flexShrink: 0,
                      }}
                    >
                      <Check size={13} />
                      <span>Complete</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Column */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* DSA Visualizer Card */}
        <div className="card" style={{ padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Layers size={16} color="var(--accent)" />
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>DSA Visualizer</h2>
          </div>
          <p style={{ margin: '0 0 14px', fontSize: 12, color: 'var(--text-muted)' }}>
            Visualize and interact with core data structures.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
            {DSA_TILES.map((tile) => {
              const Icon = tile.icon;
              return (
                <Link
                  key={tile.to}
                  to={tile.to}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: 12,
                    borderRadius: 'var(--radius-sm)',
                    background: tile.bg,
                    border: '1px solid rgba(17, 24, 39, 0.05)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Icon size={16} color={tile.color} />
                    <ChevronRight size={14} color={tile.color} />
                  </div>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)' }}>
                    {tile.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Upcoming Deadlines Card */}
        <div className="card" style={{ padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Calendar size={16} color="var(--accent)" />
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Upcoming Deadlines</h2>
          </div>

          {upcoming.length === 0 ? (
            <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>No upcoming deadlines.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {upcoming.map((t) => {
                const p = PRIORITY_META[t.priority] || PRIORITY_META[2];
                return (
                  <div key={t.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 13 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.title}</span>
                    </div>
                    <span className="mono" style={{ fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>
                      {formatDeadline(t.deadline)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

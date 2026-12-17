import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Home,
  Layers,
  ListTodo,
  Monitor,
  Plus,
} from 'lucide-react';
import { USE_FIXTURES } from '../../api/client';
import { useDataSource } from '../../state/DataSourceContext';
import { useTaskFlow } from '../../state/useTaskFlow';

const TOP_NAV = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/create', label: 'Create Task', icon: Plus },
  { to: '/tasks', label: 'All Tasks', icon: ListTodo },
  { to: '/history', label: 'Completed', icon: CheckCircle2 },
];

const DSA_ITEMS = [
  { to: '/visualizer/linked-list', label: 'Linked List' },
  { to: '/visualizer/hash-table', label: 'Hash Table' },
  { to: '/visualizer/max-heap', label: 'Max Heap' },
  { to: '/visualizer/bst', label: 'BST' },
];

export default function Layout({ children }) {
  const location = useLocation();
  const [dsaOpen, setDsaOpen] = useState(true);
  const { isOffline, refresh } = useTaskFlow();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <Layers size={16} />
          </div>
          <div>
            <div className="sidebar-brand-title">TaskFlow</div>
            <div className="sidebar-brand-sub">DSA Powered Task Manager</div>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main Navigation">
          {TOP_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={15} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <button
            type="button"
            className="sidebar-link"
            onClick={() => setDsaOpen((o) => !o)}
            style={{ width: '100%', border: 'none', background: 'transparent', cursor: 'pointer', justifyContent: 'space-between', marginTop: 4 }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
              <Monitor size={15} />
              <span>DSA Visualizer</span>
            </span>
            {dsaOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>

          {dsaOpen && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, paddingLeft: 18 }}>
              {DSA_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                  style={{ fontSize: 12.5, padding: '5px 10px' }}
                >
                  <span style={{ color: 'var(--text-muted)' }}>→</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          )}
        </nav>
      </aside>

      <div className="main-area">
        {USE_FIXTURES && (
          <div style={{ padding: '7px 20px', background: '#fffbeb', borderBottom: '1px solid #fde68a', fontSize: 12, fontWeight: 600, color: '#92400e' }}>
            FIXTURE MODE – not connected to C++ backend
          </div>
        )}

        {!USE_FIXTURES && isOffline && (
          <div style={{ padding: '7px 20px', background: '#fef2f2', borderBottom: '1px solid #fecaca', fontSize: 12, fontWeight: 600, color: '#991b1b', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Backend offline – C++ HTTP server is unreachable on /api.</span>
            <button type="button" className="btn btn-sm" onClick={refresh}>Retry</button>
          </div>
        )}

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}

import { Maximize2, Minus, Plus, RotateCcw } from 'lucide-react';
import { usePanZoom } from './usePanZoom';

export default function DiagramCanvas({ children, minHeight = 420 }) {
  const { zoom, pan, dragging, zoomIn, zoomOut, fit, reset, handlers } = usePanZoom(1);

  return (
    <div
      style={{
        position: 'relative',
        minHeight,
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'var(--bg-page)',
        backgroundImage: 'radial-gradient(var(--border-strong) 1px, transparent 1px)',
        backgroundSize: '18px 18px',
        overflow: 'hidden',
        cursor: dragging ? 'grabbing' : 'grab',
        userSelect: 'none',
      }}
      {...handlers}
    >
      <div
        style={{
          width: '100%',
          minHeight,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: 'center center',
          transition: dragging ? 'none' : 'transform 0.12s ease',
        }}
      >
        {children}
      </div>

      <div
        style={{
          position: 'absolute',
          right: 12,
          bottom: 12,
          display: 'flex',
          gap: 4,
          background: 'var(--bg-page)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          padding: 4,
          boxShadow: 'var(--shadow-sm)',
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button type="button" className="btn btn-sm" aria-label="Zoom in" onClick={zoomIn}>
          <Plus size={14} />
        </button>
        <button type="button" className="btn btn-sm" aria-label="Zoom out" onClick={zoomOut}>
          <Minus size={14} />
        </button>
        <button type="button" className="btn btn-sm" aria-label="Fit to view" onClick={fit}>
          <Maximize2 size={14} />
        </button>
        <button type="button" className="btn btn-sm" aria-label="Reset view" onClick={reset}>
          <RotateCcw size={14} />
        </button>
      </div>
    </div>
  );
}

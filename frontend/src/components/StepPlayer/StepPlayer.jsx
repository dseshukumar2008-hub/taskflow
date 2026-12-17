import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';

export default function StepPlayer({ steps = [], currentIndex, onChangeIndex }) {
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(700);

  useEffect(() => {
    if (!playing || steps.length === 0) return;
    const timer = setInterval(() => {
      onChangeIndex((prev) => {
        if (prev >= steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => clearInterval(timer);
  }, [playing, steps.length, speedMs, onChangeIndex]);

  if (steps.length === 0) return null;

  return (
    <div
      className="card"
      style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <button
          type="button"
          className="btn btn-sm"
          aria-label="Previous step"
          disabled={currentIndex <= 0}
          onClick={() => { setPlaying(false); onChangeIndex(Math.max(0, currentIndex - 1)); }}
        >
          <SkipBack size={13} />
        </button>
        <button
          type="button"
          className="btn btn-sm btn-primary"
          aria-label={playing ? 'Pause' : 'Play'}
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? <Pause size={13} /> : <Play size={13} />}
        </button>
        <button
          type="button"
          className="btn btn-sm"
          aria-label="Next step"
          disabled={currentIndex >= steps.length - 1}
          onClick={() => { setPlaying(false); onChangeIndex(Math.min(steps.length - 1, currentIndex + 1)); }}
        >
          <SkipForward size={13} />
        </button>
        <button
          type="button"
          className="btn btn-sm"
          aria-label="Reset steps"
          onClick={() => { setPlaying(false); onChangeIndex(0); }}
        >
          <RotateCcw size={13} />
        </button>
      </div>

      <span className="mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
        Step {currentIndex + 1} / {steps.length}
      </span>

      <select
        aria-label="Playback speed"
        value={speedMs}
        onChange={(e) => setSpeedMs(Number(e.target.value))}
        style={{ height: 28, fontSize: 12, border: '1px solid var(--border)', borderRadius: 6, padding: '0 6px', background: '#fff' }}
      >
        <option value={1200}>0.5x</option>
        <option value={700}>1x</option>
        <option value={350}>2x</option>
      </select>
    </div>
  );
}

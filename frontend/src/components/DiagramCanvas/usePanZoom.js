import { useCallback, useState } from 'react';

export function usePanZoom(initialZoom = 1) {
  const [zoom, setZoom] = useState(initialZoom);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });

  const zoomIn = useCallback(() => setZoom((z) => Math.min(2, +(z + 0.15).toFixed(2))), []);
  const zoomOut = useCallback(() => setZoom((z) => Math.max(0.5, +(z - 0.15).toFixed(2))), []);
  const fit = useCallback(() => {
    setZoom(0.9);
    setPan({ x: 0, y: 0 });
  }, []);
  const reset = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const onWheel = useCallback((e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    setZoom((z) => Math.min(2, Math.max(0.5, +(z + delta).toFixed(2))));
  }, []);

  const onMouseDown = useCallback((e) => {
    if (e.button !== 0) return;
    setDragging(true);
    setOrigin({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  }, [pan]);

  const onMouseMove = useCallback((e) => {
    if (!dragging) return;
    setPan({ x: e.clientX - origin.x, y: e.clientY - origin.y });
  }, [dragging, origin]);

  const onMouseUp = useCallback(() => setDragging(false), []);

  return {
    zoom,
    pan,
    dragging,
    zoomIn,
    zoomOut,
    fit,
    reset,
    handlers: { onWheel, onMouseDown, onMouseMove, onMouseUp, onMouseLeave: onMouseUp },
  };
}

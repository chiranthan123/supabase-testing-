import { useEffect, useState, useRef } from 'react';
import { Activity, Play, Pause, RotateCcw } from 'lucide-react';

export default function PerformanceMonitor({
  activeExperiment = null,
  lastRenderMs = null,
  compact = false,
}) {
  const [running, setRunning] = useState(true);
  const [fps, setFps] = useState(60);
  const [frameTimeMs, setFrameTimeMs] = useState(16.7);
  const [longTasks, setLongTasks] = useState(0);
  const [heapMb, setHeapMb] = useState(null);

  const frameCountRef = useRef(0);
  const lastSampleRef = useRef(0);
  const lastFrameRef = useRef(0);

  useEffect(() => {
    if (!running) return undefined;

    lastSampleRef.current = performance.now();
    lastFrameRef.current = performance.now();
    let rafId = 0;
    const tick = (now) => {
      frameCountRef.current += 1;
      const frameDelta = now - lastFrameRef.current;
      lastFrameRef.current = now;

      const elapsed = now - lastSampleRef.current;
      if (elapsed >= 500) {
        const currentFps = Math.round((frameCountRef.current * 1000) / elapsed);
        setFps(currentFps);
        setFrameTimeMs(Number(frameDelta.toFixed(1)));
        if (performance?.memory?.usedJSHeapSize) {
          setHeapMb(Number((performance.memory.usedJSHeapSize / (1024 * 1024)).toFixed(1)));
        }
        frameCountRef.current = 0;
        lastSampleRef.current = now;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [running]);

  useEffect(() => {
    if (!running || typeof PerformanceObserver === 'undefined') return undefined;
    let observer;
    try {
      observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        if (entries.length) {
          setLongTasks((prev) => prev + entries.length);
        }
      });
      observer.observe({ entryTypes: ['longtask'] });
    } catch {
      // Browser does not support longtask observer
    }
    return () => observer?.disconnect();
  }, [running]);

  const handleReset = () => {
    setLongTasks(0);
    frameCountRef.current = 0;
    lastSampleRef.current = performance.now();
  };

  return (
    <section className={`uilab-perf-panel ${compact ? 'uilab-perf-compact' : ''}`} aria-label="Performance monitor">
      <div className="uilab-perf-header">
        <div className="uilab-perf-title">
          <Activity size={16} />
          <span>
            Performance Telemetry
            {activeExperiment ? ` · ${activeExperiment.id}` : ''}
          </span>
        </div>
        <div className="uilab-perf-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setRunning((prev) => !prev)}
          >
            {running ? <Pause size={14} /> : <Play size={14} />}
            <span>{running ? 'Pause' : 'Resume'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleReset}
            title="Reset counters"
          >
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="uilab-perf-grid">
        <div className="uilab-perf-metric">
          <span className="uilab-perf-label">Frame Rate</span>
          <strong className="uilab-perf-value">{fps} FPS</strong>
        </div>
        <div className="uilab-perf-metric">
          <span className="uilab-perf-label">Frame Budget</span>
          <strong className="uilab-perf-value">{frameTimeMs} ms</strong>
        </div>
        <div className="uilab-perf-metric">
          <span className="uilab-perf-label">Sandbox Mount</span>
          <strong className="uilab-perf-value">
            {lastRenderMs !== null ? `${lastRenderMs} ms` : '—'}
          </strong>
        </div>
        <div className="uilab-perf-metric">
          <span className="uilab-perf-label">Long Tasks (&gt;50ms)</span>
          <strong className="uilab-perf-value">{longTasks}</strong>
        </div>
        <div className="uilab-perf-metric">
          <span className="uilab-perf-label">JS Heap</span>
          <strong className="uilab-perf-value">
            {heapMb !== null ? `${heapMb} MB` : 'N/A'}
          </strong>
        </div>
      </div>
    </section>
  );
}

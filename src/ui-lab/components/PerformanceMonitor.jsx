import { useEffect, useState, useRef } from 'react';
import { Activity, Play, Pause, RotateCcw } from 'lucide-react';

const LONG_TASKS_SUPPORTED =
  typeof PerformanceObserver !== 'undefined' &&
  Array.isArray(PerformanceObserver.supportedEntryTypes) &&
  PerformanceObserver.supportedEntryTypes.includes('longtask');

export default function PerformanceMonitor({
  activeExperiment = null,
  lastRenderMs = null,
  compact = false,
}) {
  const [running, setRunning] = useState(true);
  const [fps, setFps] = useState(null);
  const [frameTimeMs, setFrameTimeMs] = useState(null);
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
        } else {
          setHeapMb(null);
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
    if (!running || !LONG_TASKS_SUPPORTED) return undefined;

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
      // Ignore unsupported entry types
    }
    return () => observer?.disconnect();
  }, [running]);

  const handleReset = () => {
    setLongTasks(0);
    setFps(null);
    setFrameTimeMs(null);
    frameCountRef.current = 0;
    lastSampleRef.current = performance.now();
    lastFrameRef.current = performance.now();
  };

  return (
    <section
      className={`uilab-perf-panel ${compact ? 'uilab-perf-compact' : ''}`}
      aria-label="Performance monitor"
    >
      <div className="uilab-perf-header">
        <div>
          <div className="uilab-perf-title">
            <Activity size={16} />
            <span>
              Performance Telemetry
              {activeExperiment ? ` · ${activeExperiment.id}` : ''}
            </span>
          </div>
          <p className="uilab-perf-note">
            Session telemetry only — reflects this monitored browser session, not overall application performance.
          </p>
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
          <strong className="uilab-perf-value">
            {fps !== null ? `${fps} FPS` : running ? 'Sampling...' : 'Paused'}
          </strong>
        </div>
        <div className="uilab-perf-metric">
          <span className="uilab-perf-label">Frame Budget</span>
          <strong className="uilab-perf-value">
            {frameTimeMs !== null ? `${frameTimeMs} ms` : 'N/A'}
          </strong>
        </div>
        <div className="uilab-perf-metric">
          <span className="uilab-perf-label">Sandbox Mount</span>
          <strong className="uilab-perf-value">
            {lastRenderMs !== null ? `${lastRenderMs} ms` : 'N/A'}
          </strong>
        </div>
        <div className="uilab-perf-metric">
          <span className="uilab-perf-label">Long Tasks (&gt;50ms)</span>
          <strong className="uilab-perf-value">
            {LONG_TASKS_SUPPORTED ? longTasks : 'N/A'}
          </strong>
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

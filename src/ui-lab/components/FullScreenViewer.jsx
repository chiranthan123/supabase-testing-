import { useState, useEffect, useCallback } from 'react';
import {
  X,
  Monitor,
  Tablet,
  Smartphone,
  RotateCw,
  Activity,
  BookOpen,
} from 'lucide-react';
import { LAB_STATUSES } from '../data/experimentsCatalogue';
import ExperimentSandbox from './ExperimentSandbox';
import PerformanceMonitor from './PerformanceMonitor';
import ExperimentDocumentation from './ExperimentDocumentation';

const VIEWPORT_MODES = [
  { id: 'desktop', label: 'Desktop', icon: Monitor, width: '100%' },
  { id: 'tablet', label: 'Tablet (768px)', icon: Tablet, width: '768px' },
  { id: 'mobile', label: 'Mobile (390px)', icon: Smartphone, width: '390px' },
];

export default function FullScreenViewer({ experiment, onClose }) {
  const [viewport, setViewport] = useState('desktop');
  const [sandboxKey, setSandboxKey] = useState(0);
  const [showPerf, setShowPerf] = useState(true);
  const [showDocs, setShowDocs] = useState(false);
  const [renderMs, setRenderMs] = useState(null);

  useEffect(() => {
    if (!experiment) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [experiment, onClose]);

  const handleRemount = useCallback(() => {
    setRenderMs(null);
    setSandboxKey((k) => k + 1);
  }, []);

  const handleRenderMeasure = useCallback(({ durationMs }) => {
    setRenderMs(durationMs);
  }, []);

  if (!experiment) return null;

  const activeViewport = VIEWPORT_MODES.find((v) => v.id === viewport) || VIEWPORT_MODES[0];

  return (
    <div
      className="uilab-fullscreen-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="uilab-fullscreen-title"
    >
      <header className="uilab-fullscreen-bar">
        <div className="uilab-fullscreen-info">
          <code className="uilab-id-chip">{experiment.id}</code>
          <h2 id="uilab-fullscreen-title">{experiment.name}</h2>
          <span className="badge badge-course">{experiment.category}</span>
          <span className={`uilab-status-chip uilab-status-${experiment.status}`}>
            {LAB_STATUSES[experiment.status] || experiment.status}
          </span>
        </div>

        <div className="uilab-fullscreen-controls">
          <div className="uilab-viewport-group" role="group" aria-label="Viewport size presets">
            {VIEWPORT_MODES.map((mode) => {
              const Icon = mode.icon;
              return (
                <button
                  key={mode.id}
                  type="button"
                  className={`btn btn-sm ${viewport === mode.id ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setViewport(mode.id)}
                  title={mode.label}
                  aria-label={mode.label}
                >
                  <Icon size={15} />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleRemount}
            title="Remount isolated sandbox"
          >
            <RotateCw size={14} />
            <span>Remount</span>
          </button>

          <button
            type="button"
            className={`btn btn-sm ${showPerf ? 'btn-primary' : 'btn-secondary'}`}
            aria-pressed={showPerf}
            onClick={() => setShowPerf((prev) => !prev)}
          >
            <Activity size={14} />
            <span>Perf</span>
          </button>

          <button
            type="button"
            className={`btn btn-sm ${showDocs ? 'btn-primary' : 'btn-secondary'}`}
            aria-pressed={showDocs}
            onClick={() => setShowDocs((prev) => !prev)}
          >
            <BookOpen size={14} />
            <span>Docs</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close full-screen viewer"
          >
            <X size={20} />
          </button>
        </div>
      </header>

      <div className="uilab-fullscreen-body">
        {showPerf && (
          <PerformanceMonitor
            key={sandboxKey}
            activeExperiment={experiment}
            lastRenderMs={renderMs}
            compact
          />
        )}

        <div className="uilab-fullscreen-canvas">
          <div
            className="uilab-viewport-frame"
            style={{ maxWidth: activeViewport.width }}
          >
            <ExperimentSandbox
              experiment={experiment}
              sandboxKey={sandboxKey}
              minHeight={420}
              onRenderMeasure={handleRenderMeasure}
              onRetryRemount={handleRemount}
            />
          </div>
        </div>

        {showDocs && <ExperimentDocumentation experiment={experiment} />}
      </div>
    </div>
  );
}

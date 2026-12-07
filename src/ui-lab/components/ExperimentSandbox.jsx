import { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import ExperimentErrorBoundary from './ExperimentErrorBoundary';
import { getRegisteredExperiment } from '../experiments/registry';

const BASE_SHADOW_CSS = `
  :host {
    display: block;
    width: 100%;
    height: 100%;
    contain: layout style paint;
    isolation: isolate;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }
  *, *::before, *::after {
    box-sizing: border-box;
  }
  .blueprint-stage {
    min-height: 220px;
    height: 100%;
    padding: 20px;
    border-radius: 10px;
    background: linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%);
    border: 1px dashed #cbd5e1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 12px;
    color: #0f172a;
  }
  .blueprint-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
  }
  .blueprint-id {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 12px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 6px;
    background: #0f172a;
    color: #ffffff;
  }
  .blueprint-badge {
    font-size: 11px;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 999px;
    background: #e0e7ff;
    color: #3730a3;
  }
  .blueprint-title {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    color: #0f172a;
  }
  .blueprint-desc {
    margin: 4px 0 0;
    font-size: 13px;
    line-height: 1.5;
    color: #475569;
  }
  .blueprint-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    padding-top: 10px;
    border-top: 1px solid #cbd5e1;
    font-size: 11px;
    color: #64748b;
  }
  .blueprint-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .blueprint-pill {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 5px;
    padding: 2px 6px;
    font-size: 11px;
    color: #334155;
  }
`;

function SandboxContent({
  experiment,
  sandboxKey,
  minHeight,
  onRenderMeasure,
  onRetryRemount,
}) {
  const [shadowMount, setShadowMount] = useState(null);
  const [mountError, setMountError] = useState(null);
  const measureCallbackRef = useRef(onRenderMeasure);

  useEffect(() => {
    measureCallbackRef.current = onRenderMeasure;
  }, [onRenderMeasure]);

  // Callback ref guarantees we attach Shadow DOM to the exact live DOM node
  // on initial mount and after every remount, never pointing to a detached node.
  const attachShadowHost = useCallback((hostNode) => {
    if (!hostNode) {
      setShadowMount(null);
      return;
    }

    try {
      const shadow = hostNode.shadowRoot || hostNode.attachShadow({ mode: 'open' });
      let mountNode = shadow.querySelector('.uilab-shadow-mount');
      if (!mountNode) {
        mountNode = document.createElement('div');
        mountNode.className = 'uilab-shadow-mount';
        mountNode.style.height = '100%';
        shadow.appendChild(mountNode);
      }
      setMountError(null);
      setShadowMount(mountNode);
    } catch (err) {
      setShadowMount(null);
      setMountError(err?.message || 'Unable to initialize Shadow DOM sandbox.');
    }
  }, []);

  useEffect(() => {
    if (!shadowMount || !experiment) return undefined;
    const start = performance.now();
    const rafId = requestAnimationFrame(() => {
      const durationMs = Number((performance.now() - start).toFixed(2));
      measureCallbackRef.current?.({ experimentId: experiment.id, durationMs });
    });
    return () => cancelAnimationFrame(rafId);
  }, [shadowMount, experiment, sandboxKey]);

  const registered = getRegisteredExperiment(experiment.id);
  const RegisteredComponent = registered?.Component || null;

  if (mountError) {
    return (
      <div className="uilab-sandbox-error" role="alert">
        <strong>Sandbox Initialization Error</strong>
        <p>{mountError}</p>
        {onRetryRemount && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onRetryRemount}
          >
            Retry Mount
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      ref={attachShadowHost}
      className="uilab-sandbox-host"
      style={{ minHeight: `${minHeight}px` }}
      data-experiment-id={experiment.id}
    >
      {!shadowMount && (
        <div className="uilab-sandbox-loading" role="status">
          Initializing isolated Shadow DOM sandbox...
        </div>
      )}

      {shadowMount &&
        createPortal(
          <>
            <style>{BASE_SHADOW_CSS}</style>
            {registered?.styles && <style>{registered.styles}</style>}
            {RegisteredComponent ? (
              <RegisteredComponent experiment={experiment} />
            ) : (
              <div className="blueprint-stage">
                <div>
                  <div className="blueprint-top">
                    <span className="blueprint-id">{experiment.id}</span>
                    <span className="blueprint-badge">
                      {experiment.category} · {experiment.status.toUpperCase()}
                    </span>
                  </div>
                  <h3 className="blueprint-title" style={{ marginTop: '12px' }}>
                    {experiment.name}
                  </h3>
                  <p className="blueprint-desc">{experiment.description}</p>
                </div>

                <div className="blueprint-footer">
                  <span>Isolated Shadow DOM Sandbox Ready</span>
                  {experiment.baseStyles?.length ? (
                    <div className="blueprint-pills">
                      {experiment.baseStyles.map((id) => (
                        <span key={id} className="blueprint-pill">
                          {id}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span>Awaiting implementation</span>
                  )}
                </div>
              </div>
            )}
          </>,
          shadowMount
        )}
    </div>
  );
}

/**
 * Renders an experiment inside a fresh, isolated Shadow DOM root per
 * experiment/sandboxKey so CSS, keyframes, and runtime errors never leak.
 */
export default function ExperimentSandbox({
  experiment,
  sandboxKey = 0,
  minHeight = 240,
  onRenderMeasure,
  onRetryRemount,
}) {
  if (!experiment) return null;

  const instanceKey = `${experiment.id}-${sandboxKey}`;

  return (
    <ExperimentErrorBoundary key={instanceKey} onRetry={onRetryRemount}>
      <SandboxContent
        key={instanceKey}
        experiment={experiment}
        sandboxKey={sandboxKey}
        minHeight={minHeight}
        onRenderMeasure={onRenderMeasure}
        onRetryRemount={onRetryRemount}
      />
    </ExperimentErrorBoundary>
  );
}

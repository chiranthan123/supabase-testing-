import { useEffect, useRef, useState } from 'react';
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

/**
 * Renders an experiment inside an isolated Shadow DOM root so CSS, keyframes,
 * and DOM queries cannot leak into StudentDB or other experiments.
 */
export default function ExperimentSandbox({
  experiment,
  sandboxKey = 0,
  minHeight = 240,
  onRenderMeasure,
}) {
  const hostRef = useRef(null);
  const [shadowMount, setShadowMount] = useState(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const shadow = host.shadowRoot || host.attachShadow({ mode: 'open' });
    let mountNode = shadow.querySelector('.uilab-shadow-mount');
    if (!mountNode) {
      mountNode = document.createElement('div');
      mountNode.className = 'uilab-shadow-mount';
      mountNode.style.height = '100%';
      shadow.appendChild(mountNode);
    }
    setShadowMount(mountNode);
    return undefined;
  }, []);

  useEffect(() => {
    if (!onRenderMeasure || !experiment) return;
    const start = performance.now();
    const rafId = requestAnimationFrame(() => {
      const durationMs = Number((performance.now() - start).toFixed(2));
      onRenderMeasure({ experimentId: experiment.id, durationMs });
    });
    return () => cancelAnimationFrame(rafId);
  }, [experiment, sandboxKey, onRenderMeasure]);

  if (!experiment) return null;

  const registered = getRegisteredExperiment(experiment.id);
  const RegisteredComponent = registered?.Component || null;

  return (
    <ExperimentErrorBoundary key={`${experiment.id}-${sandboxKey}`}>
      <div
        ref={hostRef}
        className="uilab-sandbox-host"
        style={{ minHeight: `${minHeight}px` }}
        data-experiment-id={experiment.id}
      >
        {shadowMount &&
          createPortal(
            <>
              <style>{BASE_SHADOW_CSS}</style>
              {registered?.styles && <style>{registered.styles}</style>}
              {RegisteredComponent ? (
                <RegisteredComponent key={`${experiment.id}-${sandboxKey}`} experiment={experiment} />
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
    </ExperimentErrorBoundary>
  );
}

import { BookOpen, ShieldCheck, Layers, Accessibility } from 'lucide-react';
import { LAB_STATUSES } from '../data/experimentsCatalogue';

export default function ExperimentDocumentation({ experiment, onOpenFullScreen }) {
  if (!experiment) {
    return (
      <div className="uilab-empty-box">
        <BookOpen size={28} />
        <p>Select an experiment from the catalogue to inspect its documentation.</p>
      </div>
    );
  }

  return (
    <article className="uilab-doc-panel" aria-label={`Documentation for ${experiment.name}`}>
      <div className="uilab-doc-header">
        <div>
          <div className="uilab-doc-badges">
            <code className="uilab-id-chip">{experiment.id}</code>
            <span className="badge badge-course">{experiment.category}</span>
            <span className="uilab-kind-chip">
              {experiment.kind === 'combination' ? 'Curated Combination' : 'Individual Style'}
            </span>
            <span className={`uilab-status-chip uilab-status-${experiment.status}`}>
              {LAB_STATUSES[experiment.status] || experiment.status}
            </span>
          </div>
          <h2>{experiment.name}</h2>
          <p className="uilab-doc-summary">{experiment.description}</p>
        </div>

        {onOpenFullScreen && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onOpenFullScreen(experiment)}
          >
            Open in Full-Screen Viewer
          </button>
        )}
      </div>

      <div className="uilab-doc-grid">
        <div className="uilab-doc-card">
          <h3>
            <ShieldCheck size={16} />
            <span>Isolation Architecture</span>
          </h3>
          <ul>
            <li>Mounted inside a dedicated Shadow DOM root (<code>attachShadow</code>).</li>
            <li>Wrapped in <code>ExperimentErrorBoundary</code> so runtime errors stay local.</li>
            <li>Host enforces <code>contain: layout style paint</code> and <code>isolation: isolate</code>.</li>
          </ul>
        </div>

        <div className="uilab-doc-card">
          <h3>
            <Layers size={16} />
            <span>Composition & Tags</span>
          </h3>
          {experiment.baseStyles?.length ? (
            <p className="uilab-doc-note">
              Combines base styles:{' '}
              {experiment.baseStyles.map((id) => (
                <code key={id} className="uilab-inline-code">
                  {id}
                </code>
              ))}
            </p>
          ) : (
            <p className="uilab-doc-note">Standalone individual UI style module.</p>
          )}
          <div className="uilab-tag-row">
            {(experiment.tags || []).map((tag) => (
              <span key={tag} className="uilab-tag">
                #{tag}
              </span>
            ))}
          </div>
        </div>

        <div className="uilab-doc-card">
          <h3>
            <Accessibility size={16} />
            <span>Accessibility & Responsiveness Targets</span>
          </h3>
          <ul>
            <li>Keyboard navigable controls with visible <code>:focus-visible</code> rings.</li>
            <li>Respects <code>prefers-reduced-motion</code> for kinetic and 3D transforms.</li>
            <li>Fluid layout tested across Desktop, Tablet, and Mobile viewports.</li>
          </ul>
        </div>
      </div>
    </article>
  );
}

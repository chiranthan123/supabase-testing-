import { Maximize2, Columns2, BookOpen } from 'lucide-react';
import { LAB_STATUSES } from '../data/experimentsCatalogue';
import ExperimentSandbox from './ExperimentSandbox';

export default function ExperimentPreview({
  experiment,
  onOpenFullScreen,
  onSelectCompare,
  onOpenDocs,
  onRenderMeasure,
}) {
  if (!experiment) return null;

  return (
    <article className="uilab-preview-card">
      <div className="uilab-preview-head">
        <div className="uilab-preview-meta">
          <code className="uilab-id-chip">{experiment.id}</code>
          <span className="badge badge-course">{experiment.category}</span>
          <span className="uilab-kind-chip">
            {experiment.kind === 'combination' ? 'Combination' : 'Style'}
          </span>
          <span className={`uilab-status-chip uilab-status-${experiment.status}`}>
            {LAB_STATUSES[experiment.status] || experiment.status}
          </span>
        </div>
        <h3 className="uilab-preview-title">{experiment.name}</h3>
        <p className="uilab-preview-desc">{experiment.description}</p>
      </div>

      <div className="uilab-preview-stage">
        <ExperimentSandbox
          experiment={experiment}
          minHeight={210}
          onRenderMeasure={onRenderMeasure}
        />
      </div>

      <div className="uilab-preview-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onOpenDocs?.(experiment)}
        >
          <BookOpen size={14} />
          <span>Docs</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onSelectCompare?.(experiment)}
        >
          <Columns2 size={14} />
          <span>Compare</span>
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onOpenFullScreen?.(experiment)}
        >
          <Maximize2 size={14} />
          <span>Full Screen</span>
        </button>
      </div>
    </article>
  );
}

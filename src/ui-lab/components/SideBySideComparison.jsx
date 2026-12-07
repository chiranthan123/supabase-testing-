import { useState } from 'react';
import { ArrowLeftRight, Maximize2 } from 'lucide-react';
import { ALL_EXPERIMENTS, LAB_STATUSES } from '../data/experimentsCatalogue';
import ExperimentSandbox from './ExperimentSandbox';

export default function SideBySideComparison({
  leftExperiment,
  rightExperiment,
  onChangeLeft,
  onChangeRight,
  onOpenFullScreen,
}) {
  const [leftMs, setLeftMs] = useState(null);
  const [rightMs, setRightMs] = useState(null);

  const handleSwap = () => {
    onChangeLeft(rightExperiment);
    onChangeRight(leftExperiment);
  };

  const renderSlot = (label, selected, onChange, renderMs, setRenderMs) => (
    <div className="uilab-compare-pane">
      <div className="uilab-compare-toolbar">
        <div className="uilab-compare-select-wrap">
          <label htmlFor={`compare-${label}`}>{label}</label>
          <select
            id={`compare-${label}`}
            className="filter-select"
            value={selected?.id || ''}
            onChange={(e) => {
              const found = ALL_EXPERIMENTS.find((item) => item.id === e.target.value);
              if (found) onChange(found);
            }}
          >
            {ALL_EXPERIMENTS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id} — {item.name} ({item.category})
              </option>
            ))}
          </select>
        </div>

        {selected && (
          <div className="uilab-compare-badges">
            <span className={`uilab-status-chip uilab-status-${selected.status}`}>
              {LAB_STATUSES[selected.status] || selected.status}
            </span>
            <span className="uilab-render-chip">
              Mount: {renderMs !== null ? `${renderMs} ms` : '—'}
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onOpenFullScreen?.(selected)}
              title="Open in Full Screen"
            >
              <Maximize2 size={14} />
            </button>
          </div>
        )}
      </div>

      <div className="uilab-compare-stage">
        <ExperimentSandbox
          experiment={selected}
          minHeight={320}
          onRenderMeasure={({ durationMs }) => setRenderMs(durationMs)}
        />
      </div>
    </div>
  );

  return (
    <section className="uilab-compare-section" aria-label="Side-by-side experiment comparison">
      <div className="uilab-compare-header">
        <div>
          <h2>Side-by-Side Comparison</h2>
          <p className="card-subtitle">
            Compare any two styles or combinations in independent Shadow DOM sandboxes.
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleSwap}>
          <ArrowLeftRight size={15} />
          <span>Swap Panes</span>
        </button>
      </div>

      <div className="uilab-compare-grid">
        {renderSlot('Experiment A', leftExperiment, onChangeLeft, leftMs, setLeftMs)}
        {renderSlot('Experiment B', rightExperiment, onChangeRight, rightMs, setRightMs)}
      </div>
    </section>
  );
}

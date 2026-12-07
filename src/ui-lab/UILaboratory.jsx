import { useState, useCallback } from 'react';
import { FlaskConical, LayoutGrid, Columns2, Activity, BookOpen } from 'lucide-react';
import {
  ALL_EXPERIMENTS,
  INDIVIDUAL_STYLES,
  CURATED_COMBINATIONS,
  LAB_CATEGORIES,
} from './data/experimentsCatalogue';
import ExperimentCatalogue from './components/ExperimentCatalogue';
import SideBySideComparison from './components/SideBySideComparison';
import PerformanceMonitor from './components/PerformanceMonitor';
import ExperimentDocumentation from './components/ExperimentDocumentation';
import FullScreenViewer from './components/FullScreenViewer';
import './uiLab.css';

const LAB_TABS = [
  { id: 'catalogue', label: 'Catalogue (84)', icon: LayoutGrid },
  { id: 'compare', label: 'Side-by-Side Compare', icon: Columns2 },
  { id: 'performance', label: 'Performance Monitor', icon: Activity },
  { id: 'docs', label: 'Documentation', icon: BookOpen },
];

export default function UILaboratory() {
  const [labTab, setLabTab] = useState('catalogue');
  const [fullScreenExp, setFullScreenExp] = useState(null);
  const [docExp, setDocExp] = useState(ALL_EXPERIMENTS[0]);
  const [compareLeft, setCompareLeft] = useState(INDIVIDUAL_STYLES[0]);
  const [compareRight, setCompareRight] = useState(CURATED_COMBINATIONS[0]);
  const [lastMeasure, setLastMeasure] = useState({ experimentId: null, durationMs: null });

  const implementedCount = ALL_EXPERIMENTS.filter((e) => e.status === 'implemented').length;

  const handleRenderMeasure = useCallback((measure) => {
    setLastMeasure(measure);
  }, []);

  const handleSelectCompare = useCallback((experiment) => {
    setCompareLeft(experiment);
    setLabTab('compare');
  }, []);

  const handleOpenDocs = useCallback((experiment) => {
    setDocExp(experiment);
    setLabTab('docs');
  }, []);

  return (
    <div className="page-content uilab-page">
      <div className="page-header">
        <div>
          <div className="uilab-eyebrow">
            <FlaskConical size={15} />
            <span>Isolated Shadow DOM Sandbox</span>
          </div>
          <h1>UI Laboratory</h1>
          <p className="page-subtitle">
            Explore, compare, and benchmark {INDIVIDUAL_STYLES.length} individual UI styles and{' '}
            {CURATED_COMBINATIONS.length} curated combinations without affecting StudentDB.
          </p>
        </div>
      </div>

      <div className="uilab-summary-strip">
        <div className="uilab-summary-card">
          <span className="uilab-summary-label">Individual Styles</span>
          <strong className="uilab-summary-value">{INDIVIDUAL_STYLES.length}</strong>
        </div>
        <div className="uilab-summary-card">
          <span className="uilab-summary-label">Curated Combinations</span>
          <strong className="uilab-summary-value">{CURATED_COMBINATIONS.length}</strong>
        </div>
        <div className="uilab-summary-card">
          <span className="uilab-summary-label">Categories</span>
          <strong className="uilab-summary-value">{LAB_CATEGORIES.length}</strong>
        </div>
        <div className="uilab-summary-card">
          <span className="uilab-summary-label">Implemented</span>
          <strong className="uilab-summary-value">
            {implementedCount} / {ALL_EXPERIMENTS.length}
          </strong>
        </div>
      </div>

      <div className="uilab-tabs" role="tablist" aria-label="UI Laboratory sections">
        {LAB_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = labTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`uilab-tab-btn ${isActive ? 'active' : ''}`}
              onClick={() => setLabTab(tab.id)}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {labTab === 'catalogue' && (
        <ExperimentCatalogue
          experiments={ALL_EXPERIMENTS}
          onOpenFullScreen={setFullScreenExp}
          onSelectCompare={handleSelectCompare}
          onOpenDocs={handleOpenDocs}
          onRenderMeasure={handleRenderMeasure}
        />
      )}

      {labTab === 'compare' && (
        <SideBySideComparison
          leftExperiment={compareLeft}
          rightExperiment={compareRight}
          onChangeLeft={setCompareLeft}
          onChangeRight={setCompareRight}
          onOpenFullScreen={setFullScreenExp}
        />
      )}

      {labTab === 'performance' && (
        <div className="uilab-perf-view">
          <PerformanceMonitor
            activeExperiment={
              ALL_EXPERIMENTS.find((e) => e.id === lastMeasure.experimentId) || docExp
            }
            lastRenderMs={lastMeasure.durationMs}
          />
        </div>
      )}

      {labTab === 'docs' && (
        <div className="uilab-docs-view">
          <div className="card uilab-doc-selector">
            <label htmlFor="uilab-doc-select">Inspect Experiment Documentation:</label>
            <select
              id="uilab-doc-select"
              className="filter-select"
              value={docExp?.id || ''}
              onChange={(e) => {
                const found = ALL_EXPERIMENTS.find((item) => item.id === e.target.value);
                if (found) setDocExp(found);
              }}
            >
              {ALL_EXPERIMENTS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.id} — {item.name} ({item.category})
                </option>
              ))}
            </select>
          </div>
          <ExperimentDocumentation
            experiment={docExp}
            onOpenFullScreen={setFullScreenExp}
          />
        </div>
      )}

      <FullScreenViewer
        experiment={fullScreenExp}
        onClose={() => setFullScreenExp(null)}
      />
    </div>
  );
}

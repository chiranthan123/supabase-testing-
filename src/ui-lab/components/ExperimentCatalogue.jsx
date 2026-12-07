import { useMemo, useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { LAB_CATEGORIES, LAB_STATUSES } from '../data/experimentsCatalogue';
import ExperimentPreview from './ExperimentPreview';

export default function ExperimentCatalogue({
  experiments,
  onOpenFullScreen,
  onSelectCompare,
  onOpenDocs,
  onRenderMeasure,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [kindFilter, setKindFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return experiments.filter((item) => {
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [experiments, searchQuery, kindFilter, categoryFilter, statusFilter]);

  return (
    <div className="uilab-catalogue">
      <div className="card uilab-filter-card">
        <div className="table-toolbar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search by ID, name, description, or tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search UI experiments"
            />
          </div>

          <div className="toolbar-controls">
            <select
              className="filter-select"
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value)}
              aria-label="Filter by experiment type"
            >
              <option value="all">All Types ({experiments.length})</option>
              <option value="style">Individual Styles (36)</option>
              <option value="combination">Curated Combinations (48)</option>
            </select>

            <select
              className="filter-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {LAB_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by implementation status"
            >
              <option value="all">All Statuses</option>
              {Object.entries(LAB_STATUSES).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>

            <span className="record-counter">
              Showing {filtered.length} of {experiments.length}
            </span>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card uilab-empty-box">
          <Filter size={28} />
          <h3>No matching experiments</h3>
          <p>Try clearing your search query or adjusting the category/type filters.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearchQuery('');
              setKindFilter('all');
              setCategoryFilter('all');
              setStatusFilter('all');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="uilab-grid">
          {filtered.map((experiment) => (
            <ExperimentPreview
              key={experiment.id}
              experiment={experiment}
              onOpenFullScreen={onOpenFullScreen}
              onSelectCompare={onSelectCompare}
              onOpenDocs={onOpenDocs}
              onRenderMeasure={onRenderMeasure}
            />
          ))}
        </div>
      )}
    </div>
  );
}

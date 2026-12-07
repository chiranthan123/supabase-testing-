import { useMemo, useState } from 'react';

const NAV_SECTIONS = [
  {
    id: 'overview',
    label: 'Overview',
    title: 'Design System Telemetry',
    subtitle:
      'Modular component adoption, token parity, and accessibility compliance across active product surfaces.',
  },
  {
    id: 'systems',
    label: 'Systems',
    title: 'Token & Grid Architecture',
    subtitle:
      'Baseline 8px spatial rhythm, 12-column editorial proportions, and strict semantic colour assignments.',
  },
  {
    id: 'deliverables',
    label: 'Deliverables',
    title: 'Q4 Operational Deliverables',
    subtitle:
      'Active specification milestones, owner assignments, and verification coverage across teams.',
  },
  {
    id: 'audit',
    label: 'Audit',
    title: 'Compliance & Drift Audit',
    subtitle:
      'Automated contrast checks, tabular numeral verification, and layout regression status.',
  },
];

const KPI_CARDS = [
  { index: '01 / COVERAGE', label: 'Component Coverage', value: '94.2%', trend: '+3.8% vs Q3', tone: 'blue' },
  { index: '02 / TOKENS', label: 'Active Design Tokens', value: '1,284', trend: '+48 published', tone: 'blue' },
  { index: '03 / A11Y', label: 'WCAG AA Pass Rate', value: '99.1%', trend: '+0.6% verified', tone: 'blue' },
  { index: '04 / DEFECTS', label: 'Open UI Defects', value: '07', trend: '3 priority items', tone: 'red' },
];

const SPRINT_SERIES = [
  { week: 'W01', adoption: 62, target: 60 },
  { week: 'W02', adoption: 68, target: 65 },
  { week: 'W03', adoption: 71, target: 70 },
  { week: 'W04', adoption: 76, target: 74 },
  { week: 'W05', adoption: 82, target: 78 },
  { week: 'W06', adoption: 86, target: 82 },
  { week: 'W07', adoption: 91, target: 86 },
  { week: 'W08', adoption: 94, target: 90 },
];

const INITIAL_DELIVERABLES = [
  { id: 'DS-101', name: 'Semantic Colour Tokens', owner: 'M. Lindqvist', status: 'complete', coverage: 100, updated: '2026-11-28' },
  { id: 'DS-102', name: '12-Column Editorial Grid', owner: 'K. Watanabe', status: 'complete', coverage: 98, updated: '2026-12-01' },
  { id: 'DS-103', name: 'Accessible Modal Primitives', owner: 'A. Moreau', status: 'review', coverage: 91, updated: '2026-12-03' },
  { id: 'DS-104', name: 'Tabular Data Table Spec', owner: 'R. Patel', status: 'active', coverage: 87, updated: '2026-12-04' },
  { id: 'DS-105', name: 'Reduced-Motion Transitions', owner: 'S. Novak', status: 'review', coverage: 93, updated: '2026-12-05' },
  { id: 'DS-106', name: 'Print & Snapshot Stylesheet', owner: 'M. Lindqvist', status: 'active', coverage: 79, updated: '2026-12-06' },
];

export default function MinimalistSwissGrid() {
  const [activeNav, setActiveNav] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('id');
  const [sortDir, setSortDir] = useState('asc');
  const [rows, setRows] = useState(INITIAL_DELIVERABLES);
  const [hoveredWeek, setHoveredWeek] = useState(SPRINT_SERIES[SPRINT_SERIES.length - 1]);
  const [feedback, setFeedback] = useState('');

  const currentSection = NAV_SECTIONS.find((s) => s.id === activeNav) || NAV_SECTIONS[0];

  const visibleRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = rows.filter((row) => {
      if (statusFilter !== 'all' && row.status !== statusFilter) return false;
      if (!q) return true;
      return (
        row.id.toLowerCase().includes(q) ||
        row.name.toLowerCase().includes(q) ||
        row.owner.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'coverage') {
        cmp = a.coverage - b.coverage;
      } else {
        cmp = String(a[sortField]).localeCompare(String(b[sortField]));
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [rows, searchQuery, statusFilter, sortField, sortDir]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'coverage' ? 'desc' : 'asc');
    }
  };

  const handleToggleRowStatus = (rowId) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== rowId) return r;
        const nextStatus =
          r.status === 'active' ? 'review' : r.status === 'review' ? 'complete' : 'active';
        setFeedback(`Updated ${r.id} (${r.name}) status to ${nextStatus.toUpperCase()}.`);
        return { ...r, status: nextStatus };
      })
    );
  };

  const handleExportSnapshot = () => {
    setFeedback(
      `Snapshot prepared for ${currentSection.label}: ${visibleRows.length} deliverables in view.`
    );
  };

  return (
    <div className="sg-shell">
      {/* A. Navigation */}
      <nav className="sg-nav" aria-label="Swiss Grid Design Operations navigation">
        <div className="sg-brand">
          <span className="sg-brand-mark" aria-hidden="true" />
          <span className="sg-brand-code">GRID / 01</span>
          <span className="sg-brand-sub">Design Operations</span>
        </div>

        <button
          type="button"
          className="sg-mobile-toggle"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          {mobileMenuOpen ? 'Close' : 'Menu'}
        </button>

        <div className={`sg-nav-links ${mobileMenuOpen ? 'is-open' : ''}`}>
          {NAV_SECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sg-nav-btn ${activeNav === item.id ? 'is-active' : ''}`}
              onClick={() => {
                setActiveNav(item.id);
                setMobileMenuOpen(false);
                setFeedback(`Switched view to ${item.label}.`);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      <div className="sg-container">
        {/* B. Main Editorial Header */}
        <header className="sg-editorial">
          <div className="sg-editorial-main">
            <p className="sg-eyebrow">01 / DESIGN OPERATIONS · Q4 2026</p>
            <h1 className="sg-h1">{currentSection.title}</h1>
            <p className="sg-subtitle">{currentSection.subtitle}</p>
          </div>

          <div className="sg-editorial-meta">
            <div className="sg-meta-row">
              <span className="sg-meta-label">Period</span>
              <span className="sg-meta-val">OCT – DEC 2026</span>
            </div>
            <div className="sg-meta-row">
              <span className="sg-meta-label">Revision</span>
              <span className="sg-meta-val">04.2</span>
            </div>
            <div className="sg-meta-row">
              <span className="sg-meta-label">Grid Unit</span>
              <span className="sg-meta-val">8PX / 12-COL</span>
            </div>
            <button type="button" className="sg-btn" onClick={handleExportSnapshot}>
              Export Snapshot
            </button>
          </div>
        </header>

        {feedback && (
          <div className="sg-feedback-bar" role="status">
            <span>{feedback}</span>
            <button
              type="button"
              className="sg-feedback-dismiss"
              onClick={() => setFeedback('')}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* C. Four KPI Data Cards */}
        <section className="sg-kpi-grid" aria-label="Key performance indicators">
          {KPI_CARDS.map((card) => (
            <div key={card.index} className="sg-kpi-card">
              <span className="sg-kpi-index">{card.index}</span>
              <div className="sg-kpi-value">{card.value}</div>
              <span
                className={`sg-kpi-trend ${
                  card.tone === 'red' ? 'sg-trend-red' : 'sg-trend-blue'
                }`}
              >
                {card.trend}
              </span>
            </div>
          ))}
        </section>

        {/* D. Data Visualization + System Spec */}
        <section className="sg-modular-band" aria-label="Sprint velocity visualization">
          <div className="sg-chart-panel">
            <div className="sg-panel-head">
              <div>
                <h2 className="sg-panel-title">Sprint Token Adoption (W01–W08)</h2>
                <p className="sg-panel-sub">
                  Percentage of production views using verified Swiss Grid tokens.
                </p>
              </div>
              <div className="sg-chart-readout">
                {hoveredWeek.week}: {hoveredWeek.adoption}% (Target {hoveredWeek.target}%)
              </div>
            </div>

            <div className="sg-svg-wrap">
              <svg
                viewBox="0 0 640 210"
                className="sg-svg"
                role="img"
                aria-label="Bar chart showing weekly design token adoption from week 1 to week 8"
              >
                {[0, 25, 50, 75, 100].map((tick) => {
                  const y = 175 - (tick / 100) * 145;
                  return (
                    <g key={tick}>
                      <line x1="42" y1={y} x2="624" y2={y} stroke="#D9D9D5" strokeWidth="1" />
                      <text
                        x="34"
                        y={y + 4}
                        textAnchor="end"
                        fill="#777777"
                        fontSize="10"
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}

                {SPRINT_SERIES.map((item, idx) => {
                  const slotWidth = 570 / SPRINT_SERIES.length;
                  const barWidth = 34;
                  const x = 52 + idx * slotWidth + (slotWidth - barWidth) / 2;
                  const barHeight = (item.adoption / 100) * 145;
                  const y = 175 - barHeight;
                  const targetY = 175 - (item.target / 100) * 145;
                  const isSelected = hoveredWeek.week === item.week;

                  return (
                    <g
                      key={item.week}
                      onMouseEnter={() => setHoveredWeek(item)}
                      onClick={() => setHoveredWeek(item)}
                    >
                      <rect
                        x={x}
                        y={y}
                        width={barWidth}
                        height={barHeight}
                        fill={isSelected ? '#E53935' : '#171717'}
                        className="sg-bar-rect"
                        style={{ animationDelay: `${idx * 35}ms` }}
                      />
                      <line
                        x1={x - 4}
                        y1={targetY}
                        x2={x + barWidth + 4}
                        y2={targetY}
                        stroke="#345B8C"
                        strokeWidth="2"
                      />
                      <text
                        x={x + barWidth / 2}
                        y="196"
                        textAnchor="middle"
                        fill="#777777"
                        fontSize="10"
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      >
                        {item.week}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <aside className="sg-notes-panel" aria-label="Grid specification summary">
            <div>
              <h2 className="sg-panel-title">System Specification</h2>
              <p className="sg-panel-sub">
                Strict proportional tokens governing this layout.
              </p>
            </div>

            <ul className="sg-spec-list">
              <li className="sg-spec-item">
                <span className="sg-spec-key">Canvas</span>
                <span className="sg-spec-val">#F7F7F4</span>
              </li>
              <li className="sg-spec-item">
                <span className="sg-spec-key">Primary Ink</span>
                <span className="sg-spec-val">#171717</span>
              </li>
              <li className="sg-spec-item">
                <span className="sg-spec-key">Swiss Accent</span>
                <span className="sg-spec-val">#E53935</span>
              </li>
              <li className="sg-spec-item">
                <span className="sg-spec-key">Secondary</span>
                <span className="sg-spec-val">#345B8C</span>
              </li>
              <li className="sg-spec-item">
                <span className="sg-spec-key">Hairline</span>
                <span className="sg-spec-val">1px #D9D9D5</span>
              </li>
            </ul>
          </aside>
        </section>

        {/* E & F. Interactive Controls + Data Table */}
        <section className="sg-table-section" aria-label="Design operations deliverables">
          <div className="sg-toolbar">
            <div className="sg-search-wrap">
              <input
                type="search"
                className="sg-input"
                placeholder="Filter by ID, deliverable, or owner..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search deliverables"
              />
            </div>

            <div className="sg-filter-group" role="group" aria-label="Filter by status">
              {['all', 'active', 'review', 'complete'].map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`sg-pill-btn ${statusFilter === status ? 'is-active' : ''}`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="sg-table-scroll">
            <table className="sg-table">
              <thead>
                <tr>
                  <th>
                    <button type="button" className="sg-sort-btn" onClick={() => handleSort('id')}>
                      ID {sortField === 'id' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                    </button>
                  </th>
                  <th>
                    <button type="button" className="sg-sort-btn" onClick={() => handleSort('name')}>
                      Deliverable {sortField === 'name' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                    </button>
                  </th>
                  <th>
                    <button type="button" className="sg-sort-btn" onClick={() => handleSort('owner')}>
                      Owner {sortField === 'owner' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                    </button>
                  </th>
                  <th>Status</th>
                  <th>
                    <button
                      type="button"
                      className="sg-sort-btn"
                      onClick={() => handleSort('coverage')}
                    >
                      Coverage {sortField === 'coverage' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                    </button>
                  </th>
                  <th>
                    <button
                      type="button"
                      className="sg-sort-btn"
                      onClick={() => handleSort('updated')}
                    >
                      Updated {sortField === 'updated' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                    </button>
                  </th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="sg-empty-row">
                      No deliverables match the active search or status filter.
                    </td>
                  </tr>
                ) : (
                  visibleRows.map((row) => (
                    <tr key={row.id}>
                      <td className="sg-mono-num">{row.id}</td>
                      <td>
                        <strong>{row.name}</strong>
                      </td>
                      <td>{row.owner}</td>
                      <td>
                        <span className="sg-status-cell">
                          <span className={`sg-dot sg-dot-${row.status}`} aria-hidden="true" />
                          <span>{row.status}</span>
                        </span>
                      </td>
                      <td className="sg-mono-num">{row.coverage}%</td>
                      <td className="sg-mono-num">{row.updated}</td>
                      <td>
                        <button
                          type="button"
                          className="sg-btn sg-btn-ghost"
                          onClick={() => handleToggleRowStatus(row.id)}
                        >
                          Cycle Status
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

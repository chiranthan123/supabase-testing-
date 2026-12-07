export const swissGridStyles = `
  :host {
    --sg-bg: #F7F7F4;
    --sg-surface: #FFFFFF;
    --sg-surface-alt: #EFEFE9;
    --sg-ink: #171717;
    --sg-muted: #777777;
    --sg-border: #D9D9D5;
    --sg-red: #E53935;
    --sg-blue: #345B8C;
    --sg-green: #2E7D32;
    --sg-font: 'Helvetica Neue', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
    --sg-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

    display: block;
    width: 100%;
    color: var(--sg-ink);
    background-color: var(--sg-bg);
    font-family: var(--sg-font);
    -webkit-font-smoothing: antialiased;
  }

  .sg-shell {
    container-type: inline-size;
    container-name: swiss-grid;
    background-color: var(--sg-bg);
    color: var(--sg-ink);
    border: 1px solid var(--sg-border);
    min-height: 100%;
    width: 100%;
    overflow-x: hidden;
  }

  .sg-container {
    max-width: 1320px;
    margin: 0 auto;
    padding: 0 24px 32px;
  }

  /* A. Top Navigation */
  .sg-nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 14px 24px;
    border-bottom: 1px solid var(--sg-border);
    background-color: var(--sg-bg);
    position: relative;
  }

  .sg-brand {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  .sg-brand-mark {
    width: 14px;
    height: 14px;
    background-color: var(--sg-red);
    flex-shrink: 0;
  }

  .sg-brand-code {
    font-family: var(--sg-mono);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--sg-ink);
  }

  .sg-brand-sub {
    font-size: 12px;
    color: var(--sg-muted);
    border-left: 1px solid var(--sg-border);
    padding-left: 12px;
    white-space: nowrap;
  }

  .sg-nav-links {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .sg-nav-btn {
    appearance: none;
    background: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    padding: 10px 14px;
    min-height: 44px;
    font-family: inherit;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--sg-muted);
    cursor: pointer;
    transition: color 0.16s ease, border-color 0.16s ease;
  }

  .sg-nav-btn:hover {
    color: var(--sg-ink);
  }

  .sg-nav-btn:focus-visible,
  .sg-btn:focus-visible,
  .sg-pill-btn:focus-visible,
  .sg-sort-btn:focus-visible,
  .sg-input:focus-visible,
  .sg-mobile-toggle:focus-visible {
    outline: 2px solid var(--sg-blue);
    outline-offset: 2px;
  }

  .sg-nav-btn.is-active {
    color: var(--sg-ink);
    border-bottom-color: var(--sg-red);
  }

  .sg-mobile-toggle {
    display: none;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    padding: 8px 12px;
    border: 1px solid var(--sg-border);
    background-color: var(--sg-surface);
    color: var(--sg-ink);
    font-family: var(--sg-mono);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
  }

  /* B. Editorial Header */
  .sg-editorial {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 24px;
    padding: 28px 0 24px;
    border-bottom: 1px solid var(--sg-border);
    align-items: end;
  }

  .sg-editorial-main {
    grid-column: span 8;
  }

  .sg-eyebrow {
    font-family: var(--sg-mono);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--sg-red);
    margin: 0 0 10px;
  }

  .sg-h1 {
    margin: 0;
    font-size: clamp(24px, 3.2vw, 40px);
    font-weight: 700;
    line-height: 1.08;
    letter-spacing: -0.025em;
    color: var(--sg-ink);
  }

  .sg-subtitle {
    margin: 12px 0 0;
    font-size: 14px;
    line-height: 1.55;
    color: var(--sg-muted);
    max-width: 58ch;
  }

  .sg-editorial-meta {
    grid-column: span 4;
    display: flex;
    flex-direction: column;
    gap: 10px;
    border-left: 1px solid var(--sg-border);
    padding-left: 20px;
  }

  .sg-meta-row {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    font-size: 12px;
    border-bottom: 1px solid var(--sg-border);
    padding-bottom: 6px;
  }

  .sg-meta-label {
    font-family: var(--sg-mono);
    color: var(--sg-muted);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .sg-meta-val {
    font-family: var(--sg-mono);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--sg-ink);
  }

  .sg-feedback-bar {
    margin-top: 16px;
    padding: 10px 14px;
    border: 1px solid var(--sg-blue);
    background-color: var(--sg-surface);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    font-size: 12px;
    color: var(--sg-ink);
  }

  .sg-feedback-dismiss {
    appearance: none;
    background: transparent;
    border: none;
    color: var(--sg-blue);
    font-family: var(--sg-mono);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    cursor: pointer;
    padding: 4px 6px;
  }

  /* C. Four KPI Data Cards */
  .sg-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    border-bottom: 1px solid var(--sg-border);
  }

  .sg-kpi-card {
    padding: 20px 18px;
    border-right: 1px solid var(--sg-border);
    display: flex;
    flex-direction: column;
    gap: 10px;
    background-color: var(--sg-bg);
    transition: background-color 0.16s ease;
  }

  .sg-kpi-card:last-child {
    border-right: none;
  }

  .sg-kpi-card:hover {
    background-color: var(--sg-surface);
  }

  .sg-kpi-index {
    font-family: var(--sg-mono);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--sg-muted);
    text-transform: uppercase;
  }

  .sg-kpi-value {
    font-size: 32px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
    color: var(--sg-ink);
  }

  .sg-kpi-trend {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: var(--sg-mono);
    font-size: 11px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .sg-trend-blue {
    color: var(--sg-blue);
  }

  .sg-trend-red {
    color: var(--sg-red);
  }

  /* D. Asymmetric Modular Content + Chart */
  .sg-modular-band {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 24px;
    padding: 24px 0;
    border-bottom: 1px solid var(--sg-border);
  }

  .sg-chart-panel {
    grid-column: span 8;
    background-color: var(--sg-surface);
    border: 1px solid var(--sg-border);
    padding: 20px;
  }

  .sg-panel-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }

  .sg-panel-title {
    margin: 0;
    font-size: 14px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .sg-panel-sub {
    margin: 4px 0 0;
    font-size: 12px;
    color: var(--sg-muted);
  }

  .sg-chart-readout {
    font-family: var(--sg-mono);
    font-size: 12px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    padding: 4px 8px;
    border: 1px solid var(--sg-border);
    background-color: var(--sg-bg);
  }

  .sg-svg-wrap {
    width: 100%;
    overflow: hidden;
  }

  .sg-svg {
    width: 100%;
    height: auto;
    display: block;
  }

  .sg-bar-rect {
    transform-box: fill-box;
    transform-origin: bottom;
    animation: sgBarRise 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
    cursor: pointer;
    transition: opacity 0.15s ease;
  }

  .sg-bar-rect:hover {
    opacity: 0.85;
  }

  @keyframes sgBarRise {
    from {
      transform: scaleY(0.05);
    }
    to {
      transform: scaleY(1);
    }
  }

  .sg-notes-panel {
    grid-column: span 4;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 16px;
    border: 1px solid var(--sg-border);
    background-color: var(--sg-surface);
    padding: 20px;
  }

  .sg-spec-list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .sg-spec-item {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    border-bottom: 1px solid var(--sg-border);
    padding-bottom: 8px;
    font-size: 12px;
  }

  .sg-spec-key {
    color: var(--sg-muted);
    font-family: var(--sg-mono);
    text-transform: uppercase;
  }

  .sg-spec-val {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }

  /* E & F. Controls + Data Table */
  .sg-table-section {
    padding-top: 24px;
  }

  .sg-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 16px;
  }

  .sg-search-wrap {
    flex: 1;
    min-width: 210px;
    max-width: 340px;
  }

  .sg-input {
    width: 100%;
    min-height: 44px;
    padding: 10px 12px;
    border: 1px solid var(--sg-border);
    background-color: var(--sg-surface);
    color: var(--sg-ink);
    font-family: inherit;
    font-size: 13px;
  }

  .sg-filter-group {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .sg-pill-btn {
    appearance: none;
    min-height: 44px;
    padding: 8px 14px;
    border: 1px solid var(--sg-border);
    background-color: var(--sg-surface);
    color: var(--sg-muted);
    font-family: var(--sg-mono);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .sg-pill-btn:hover {
    color: var(--sg-ink);
    border-color: var(--sg-ink);
  }

  .sg-pill-btn.is-active {
    background-color: var(--sg-ink);
    border-color: var(--sg-ink);
    color: #FFFFFF;
  }

  .sg-btn {
    appearance: none;
    min-height: 44px;
    padding: 8px 14px;
    border: 1px solid var(--sg-ink);
    background-color: var(--sg-ink);
    color: #FFFFFF;
    font-family: var(--sg-mono);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease;
  }

  .sg-btn:hover {
    background-color: var(--sg-red);
    border-color: var(--sg-red);
  }

  .sg-btn-ghost {
    background-color: transparent;
    color: var(--sg-ink);
    border-color: var(--sg-border);
    min-height: 36px;
    padding: 6px 10px;
  }

  .sg-btn-ghost:hover {
    background-color: var(--sg-ink);
    border-color: var(--sg-ink);
    color: #FFFFFF;
  }

  .sg-table-scroll {
    width: 100%;
    overflow-x: auto;
    border: 1px solid var(--sg-border);
    background-color: var(--sg-surface);
  }

  .sg-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
    text-align: left;
  }

  .sg-table th {
    padding: 12px 14px;
    border-bottom: 1px solid var(--sg-ink);
    background-color: var(--sg-surface-alt);
    font-family: var(--sg-mono);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: var(--sg-ink);
    white-space: nowrap;
  }

  .sg-sort-btn {
    appearance: none;
    background: transparent;
    border: none;
    padding: 4px 0;
    font: inherit;
    color: inherit;
    text-transform: inherit;
    letter-spacing: inherit;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }

  .sg-table td {
    padding: 13px 14px;
    border-bottom: 1px solid var(--sg-border);
    vertical-align: middle;
  }

  .sg-table tbody tr {
    transition: background-color 0.12s ease;
  }

  .sg-table tbody tr:hover {
    background-color: var(--sg-bg);
  }

  .sg-table tbody tr:last-child td {
    border-bottom: none;
  }

  .sg-mono-num {
    font-family: var(--sg-mono);
    font-variant-numeric: tabular-nums;
  }

  .sg-status-cell {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-family: var(--sg-mono);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    white-space: nowrap;
  }

  .sg-dot {
    width: 8px;
    height: 8px;
    display: inline-block;
  }

  .sg-dot-active {
    background-color: var(--sg-blue);
  }

  .sg-dot-review {
    background-color: var(--sg-red);
  }

  .sg-dot-complete {
    background-color: var(--sg-green);
  }

  .sg-empty-row {
    text-align: center;
    padding: 28px 14px;
    color: var(--sg-muted);
    font-size: 13px;
  }

  /* Container-query responsive rules (works both in preview cards & full-screen viewports) */
  @container swiss-grid (max-width: 960px) {
    .sg-kpi-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .sg-kpi-card {
      border-bottom: 1px solid var(--sg-border);
    }
    .sg-kpi-card:nth-child(2n) {
      border-right: none;
    }
    .sg-chart-panel,
    .sg-notes-panel {
      grid-column: span 12;
    }
  }

  @container swiss-grid (max-width: 680px) {
    .sg-container {
      padding: 0 16px 24px;
    }
    .sg-nav {
      padding: 12px 16px;
      flex-wrap: wrap;
    }
    .sg-mobile-toggle {
      display: inline-flex;
    }
    .sg-nav-links {
      display: none;
      width: 100%;
      flex-direction: column;
      align-items: stretch;
      border-top: 1px solid var(--sg-border);
      padding-top: 8px;
    }
    .sg-nav-links.is-open {
      display: flex;
    }
    .sg-nav-btn {
      text-align: left;
      border-bottom: 1px solid var(--sg-border);
      border-left: 3px solid transparent;
    }
    .sg-nav-btn.is-active {
      border-bottom-color: var(--sg-border);
      border-left-color: var(--sg-red);
    }
    .sg-editorial {
      grid-template-columns: 1fr;
      gap: 16px;
    }
    .sg-editorial-main,
    .sg-editorial-meta {
      grid-column: span 1;
    }
    .sg-editorial-meta {
      border-left: none;
      border-top: 1px solid var(--sg-border);
      padding-left: 0;
      padding-top: 14px;
    }
  }

  @container swiss-grid (max-width: 480px) {
    .sg-kpi-grid {
      grid-template-columns: 1fr;
    }
    .sg-kpi-card {
      border-right: none;
    }
    .sg-brand-sub {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .sg-bar-rect {
      animation: none;
    }
    .sg-nav-btn,
    .sg-kpi-card,
    .sg-pill-btn,
    .sg-btn,
    .sg-table tbody tr {
      transition: none;
    }
  }
`;

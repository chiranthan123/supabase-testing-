export const LAB_CATEGORIES = [
  'Fundamental',
  'Animation',
  '3D',
  'Specialised',
  'Experimental',
  'Hybrid',
];

export const LAB_STATUSES = {
  planned: 'Planned',
  in_progress: 'In Progress',
  implemented: 'Implemented',
};

// 36 Individual UI Styles across 6 categories (6 per category)
export const INDIVIDUAL_STYLES = [
  // Fundamental (6)
  {
    id: 'style-01',
    kind: 'style',
    name: 'Minimalist Swiss Grid',
    category: 'Fundamental',
    status: 'implemented',
    description: 'Strict typographic hierarchy, crisp 1px hairlines, and asymmetric modular grid proportions.',
    tags: ['typography', 'grid', 'minimal'],
    documentation: {
      designIdentity: {
        philosophy:
          'Inspired by International Typographic Style (Swiss Design): objective clarity, mathematical grids, asymmetric balance, and zero decorative clutter. Every pixel of space and every 1px rule serves information hierarchy.',
        historicalContext:
          'Rooted in 1950s Swiss graphic design (Josef Müller-Brockmann, Armin Hofmann, Emil Ruder), where modular grids and grotesque sans-serif typography replaced ornate illustration with systematic legibility.',
        visualCharacteristics: [
          'Exposed 1px solid #D9D9D5 structural hairlines instead of drop shadows or rounded glass cards.',
          'Warm paper off-white canvas (#F7F7F4) paired with high-contrast near-black ink (#171717).',
          'Asymmetric 12-column editorial proportions (e.g., 8/4 header and chart-to-spec splits).',
          'Geometric 8px square status indicators and crisp 0px–2px corner radii.',
        ],
        corePrinciples: [
          'Why Swiss Grid works for data-heavy interfaces: strict alignment lets the eye scan KPIs, axes, and table columns vertically without cognitive friction.',
          'Why typography matters: clear scale jumps between display headings, uppercase monospace labels, and tabular numerals eliminate the need for heavy badges or boxes.',
          'Restrained colour: 90%+ neutral canvas/ink so a single Swiss Red (#E53935) or Muted Blue (#345B8C) signal immediately commands attention.',
        ],
        typography:
          'Helvetica Neue / Inter sans-serif for display headings (tight -0.025em tracking) and body copy, paired with uppercase monospace metadata labels and font-variant-numeric: tabular-nums on all KPIs, chart ticks, and table figures.',
        colourSystem:
          'A restrained 6-token palette: neutral warm paper canvas, high-contrast ink, secondary grey metadata, hairline borders, and two purposeful semantic accents (Swiss Red for active/priority signals, Muted Blue for positive/baseline metrics).',
        palette: [
          { name: 'Warm Paper Canvas', hex: '#F7F7F4' },
          { name: 'Elevated Surface', hex: '#FFFFFF' },
          { name: 'Primary Ink', hex: '#171717' },
          { name: 'Secondary Grey', hex: '#777777' },
          { name: 'Hairline Border', hex: '#D9D9D5' },
          { name: 'Swiss Red Accent', hex: '#E53935' },
          { name: 'Muted Blue Accent', hex: '#345B8C' },
        ],
        spacingAndLayout:
          '8px spatial rhythm (8px, 12px, 16px, 20px, 24px, 32px) across a 12-column modular grid. KPI cards share full-bleed 1px borders; major horizontal bands are separated by full-width 1px dividers.',
        componentCharacteristics:
          'Flat hairline buttons with invert-on-hover feedback, 44px minimum touch targets, inline SVG bar/target charts without chart-library bloat, and sortable tabular data grids.',
      },
      practicalApplications: {
        industries: [
          'Financial technology, trading desks, and portfolio analytics',
          'Design systems, developer tooling, and engineering operations',
          'Architecture, industrial design, and editorial publishing',
          'Enterprise logistics, supply-chain telemetry, and compliance',
        ],
        businessTypes: [
          'B2B SaaS platforms where speed and clarity trump decorative branding',
          'Design & engineering agencies showcasing systematic craft',
          'Data-intensive internal operations teams and research labs',
        ],
        applicationTypes: [
          'Executive & operational telemetry dashboards',
          'Design token & component documentation portals',
          'Financial ledgers, audit logs, and inventory tables',
          'Editorial portfolios, exhibition catalogues, and annual reports',
        ],
        suitablePagesAndComponents: [
          'KPI summary strips, multi-column editorial headers, and sortable data tables',
          'Inline SVG trend charts, specification sidebars, and filter toolbars',
          'Settings matrices, release changelogs, and system health monitors',
        ],
        useCases: [
          'Design Operations (Design Ops) tracking token adoption and WCAG compliance',
          'Quarterly executive reporting where numbers must be scanned in seconds',
          'Minimalist product catalogues that spotlight photography and specs',
        ],
        productExamples: [
          'Swiss-style design system portals (e.g., Braun/Dieter Rams-inspired hardware specs)',
          'Institutional finance terminals and clean SaaS billing consoles',
          'Architectural studio portfolios and museum exhibition archives',
        ],
      },
      limitations: {
        advantages: [
          'Exceptional scanability for dense tables, KPIs, and multi-column metadata.',
          'Lightweight CSS and fast rendering (no heavy blur filters or 3D compositing).',
          'Timeless, authoritative aesthetic that ages well across product iterations.',
        ],
        disadvantages: [
          'Can feel austere, clinical, or overly rigid for consumer entertainment brands.',
          'Relies heavily on disciplined copy length—unbounded text quickly breaks grid symmetry.',
          'Sharp 1px hairlines expose any alignment or padding inconsistency immediately.',
        ],
        accessibilityConsiderations: [
          'Ensure secondary grey text (#777777 on #F7F7F4) is reserved for large/non-critical labels or darkened to #595959 for strict WCAG AA body contrast.',
          'Never rely solely on colour (red vs. blue) for status—pair geometric shapes with text labels.',
          'Maintain visible 2px :focus-visible outlines and 44px touch targets on compact controls.',
        ],
        performanceConsiderations: [
          'Minimal paint cost: flat backgrounds and 1px borders avoid GPU-heavy backdrop-filter.',
          'Use transform: scaleY() on SVG bars for compositor-friendly entrance animations and disable under prefers-reduced-motion.',
        ],
        whenNotToUse: [
          'Playful gaming, children’s apps, or expressive lifestyle/social feeds.',
          'Marketing landing pages that require emotional storytelling, illustrations, or rich gradients.',
          'Applications with unpredictable user-generated media of varying aspect ratios without cropping.',
        ],
        commonMistakes: [
          'Adding drop shadows, heavy gradients, or 16px border-radius cards that dilute Swiss discipline.',
          'Using too many accent colours—more than 2 accents breaks the neutral-first hierarchy.',
          'Forgetting tabular-nums on numeric columns, causing digits to jitter when sorting or updating.',
        ],
      },
      implementation: {
        htmlStructure:
          'Semantic landmarks (<nav>, <header>, <section>, <aside>, <table>) with a top-level .sg-shell container, 12-column CSS Grid bands, and an overflow-x: auto wrapper around the <table>.',
        cssTechniques:
          'CSS Grid (repeat(12, minmax(0, 1fr))), CSS Container Queries (@container swiss-grid) for component-level responsiveness, CSS custom properties on :host, and font-variant-numeric: tabular-nums.',
        reactConsiderations:
          'Keep filter, search, and sort state local with useMemo for derived table rows; isolate styles inside Shadow DOM (or CSS Modules) so hairline resets never leak.',
        responsiveStrategy:
          'Use container queries (@container max-width: 960px / 680px / 480px) to collapse 4-col KPIs -> 2-col -> 1-col, stack 8/4 asymmetric bands to 12-col, and toggle a mobile nav drawer.',
        animationGuidance:
          'Keep transitions under 160ms (border/ink color shifts) and use a single restrained mount animation on chart bars, wrapped in @media (prefers-reduced-motion: reduce).',
        accessibilityRequirements:
          'Include aria-label on nav/chart/table regions, aria-expanded on the mobile menu button, role="status" on live feedback banners, and keyboard-operable sort buttons inside <th>.',
        browserCompatibility:
          'CSS Grid, Shadow DOM, and CSS Container Queries (@container) are supported in all modern evergreen browsers (Chrome 105+, Edge 105+, Safari 16+, Firefox 110+).',
        codeSnippet: `.sg-shell {\n  container-type: inline-size;\n  background: #F7F7F4;\n  color: #171717;\n  border: 1px solid #D9D9D5;\n}\n.sg-editorial {\n  display: grid;\n  grid-template-columns: repeat(12, minmax(0, 1fr));\n  gap: 24px;\n  border-bottom: 1px solid #D9D9D5;\n}\n.sg-kpi-value {\n  font-variant-numeric: tabular-nums;\n  letter-spacing: -0.03em;\n}`,
      },
      aiPrompt: `Design and implement a [APPLICATION_OR_WEBSITE_TYPE] in the Minimalist Swiss Grid (International Typographic Style) aesthetic.

Context:
- Industry: [INDUSTRY]
- Target Audience: [TARGET_AUDIENCE]
- Primary Purpose: [PRIMARY_PURPOSE]
- Technology Stack: [TECHNOLOGY_STACK]

Pages & Components:
- Required Pages / Views: [REQUIRED_PAGES]
- Main Components: [MAIN_COMPONENTS]

Visual & Layout System:
- Brand Colours: Use a restrained neutral canvas (#F7F7F4 warm off-white, #FFFFFF elevated surface, #171717 primary ink, #777777 secondary grey, #D9D9D5 1px hairline borders) with [BRAND_COLOURS] as the primary and secondary accents.
- Typography Preferences: [TYPOGRAPHY_PREFERENCES] with strong display scale, uppercase monospace metadata labels, and font-variant-numeric: tabular-nums on all numeric metrics and tables.
- Grid & Spacing: Strict 12-column asymmetric modular grid (e.g., 8/4 splits) on an 8px spacing scale, using exposed 1px dividers instead of drop shadows or heavy rounded corners.

Requirements:
- Functional Requirements: [FUNCTIONAL_REQUIREMENTS]
- Responsive Requirements: [RESPONSIVE_REQUIREMENTS] (zero horizontal overflow across 1440px, 1280px, 768px, and 390px; collapsible mobile nav; horizontally scrollable data tables).
- Accessibility Requirements: [ACCESSIBILITY_REQUIREMENTS] (semantic landmarks, 44px minimum touch targets, visible :focus-visible rings, and prefers-reduced-motion support).`,
      promptExamples: [
        {
          title: 'Enterprise Dashboard',
          focus: 'Cloud FinOps & Infrastructure Telemetry',
          prompt: `Design and implement an Enterprise Cloud FinOps Dashboard in the Minimalist Swiss Grid (International Typographic Style) aesthetic.

Context:
- Industry: Enterprise Cloud Infrastructure & FinOps
- Target Audience: Platform Engineering Leads and Finance Controllers
- Primary Purpose: Monitor multi-region cloud spend, budget variance, and idle resource remediation in real time
- Technology Stack: React, Vite, CSS Grid, inline SVG charts

Pages & Components:
- Required Pages / Views: Cost Overview, Cluster Allocation, Anomaly Audit, Budget Rules
- Main Components: Top navigation bar with active red underline, 12-column editorial summary header with reporting period metadata, 4 hairline KPI cards (Monthly Spend, Forecast Variance, Savings Captured, Open Anomalies), inline SVG weekly spend-vs-budget chart, and a sortable/filterable resource cost table.

Visual & Layout System:
- Brand Colours: #F7F7F4 warm paper canvas, #171717 ink, #D9D9D5 1px hairlines, #E53935 Swiss Red for budget overruns, #345B8C Muted Blue for savings/targets.
- Typography Preferences: Helvetica Neue / Inter sans-serif headings with monospace uppercase labels and tabular-nums on all currency and percentage values.

Requirements:
- Functional Requirements: Live search by cluster/service, status filter pills (All, Optimal, Warning, Over Budget), sortable columns, and row-level "Flag for Review" feedback.
- Responsive Requirements: Clean adaptation across 1440px, 1280px, 768px, and 390px with zero page overflow.
- Accessibility Requirements: WCAG AA contrast, 44px touch targets, keyboard-sortable table headers, and prefers-reduced-motion support.`,
        },
        {
          title: 'Professional Portfolio',
          focus: 'Industrial & Architectural Design Studio',
          prompt: `Design and implement a Professional Architecture & Industrial Design Portfolio in the Minimalist Swiss Grid (International Typographic Style) aesthetic.

Context:
- Industry: Architecture & Industrial Design
- Target Audience: Design Directors, Cultural Institutions, and Architectural Clients
- Primary Purpose: Present selected built works, spatial specifications, and studio publications with editorial precision
- Technology Stack: React, Vite, CSS Grid + Container Queries

Pages & Components:
- Required Pages / Views: Selected Works, Studio Index, Exhibitions, Contact & Dossier
- Main Components: Minimal top nav with red square studio mark, large asymmetric 8/4 editorial hero with project index metadata, a 4-column studio metrics strip (Completed Works, Active Commissions, Awards, Years Active), modular project grid with strict 1px borders, and a filterable chronological works index table.

Visual & Layout System:
- Brand Colours: #F7F7F4 off-white paper canvas, #171717 primary ink, #777777 metadata grey, #D9D9D5 1px borders, #E53935 Swiss Red for active project markers, #345B8C Muted Blue for exhibition links.
- Typography Preferences: Bold tight-tracked grotesque sans-serif titles paired with monospace project codes (PRJ-01..PRJ-12) and tabular-nums for years and square-footage figures.

Requirements:
- Functional Requirements: Discipline filter pills (All, Residential, Cultural, Civic), instant project search, and expandable project specification drawer.
- Responsive Requirements: Seamless scaling from 1440px desktop down to 390px mobile with collapsible navigation menu.
- Accessibility Requirements: Semantic landmarks, descriptive alt text on architectural imagery, keyboard focus rings, and reduced-motion compliance.`,
        },
        {
          title: 'E-commerce Website',
          focus: 'Precision Timepieces & Minimalist Hardware Storefront',
          prompt: `Design and implement a Minimalist Hardware & Precision Timepiece E-commerce Storefront in the Minimalist Swiss Grid (International Typographic Style) aesthetic.

Context:
- Industry: Precision Consumer Hardware & Horology Retail
- Target Audience: Design-conscious buyers who value technical specifications and transparent pricing
- Primary Purpose: Browse, filter, compare technical specs, and add precision products to a persistent cart
- Technology Stack: React, Vite, CSS Grid, scoped component styles

Pages & Components:
- Required Pages / Views: Catalogue, Technical Comparison, Editions, Bag / Checkout Summary
- Main Components: Minimal top nav with live bag counter, asymmetric 8/4 featured edition hero, 4-column edition highlight strip, filterable product grid with clean 1px hairline frames, and a tabular technical-specification comparison table.

Visual & Layout System:
- Brand Colours: #F7F7F4 warm neutral background, #FFFFFF product framing, #171717 ink, #D9D9D5 1px borders, #E53935 Swiss Red for "Add to Bag" and limited-edition badges, #345B8C Muted Blue for stock/shipping status.
- Typography Preferences: Clean grotesque sans-serif product titles with monospace SKU codes, dimensions, and tabular-nums pricing.

Requirements:
- Functional Requirements: Category & price-range filtering, SKU search, side-by-side spec comparison toggle, and instant cart quantity updates with status feedback.
- Responsive Requirements: 4-column product grid on desktop (1440px), 2-column on tablet (768px), 1-column on mobile (390px) with 44px touch targets.
- Accessibility Requirements: Accessible form labels, keyboard-navigable filters and cart drawer, high-contrast focus outlines, and prefers-reduced-motion support.`,
        },
      ],
      evaluation: {
        whenToSelect: [
          'When building data-dense dashboards, financial/operational consoles, or design system portals where clarity is paramount.',
          'When content hierarchy and rapid scanning matter more than decorative storytelling.',
          'When you want a fast, low-overhead CSS architecture without heavy blur or 3D effects.',
        ],
        whenToCombine: [
          'Combine with Spring Physics (style-07) -> style-33 for crisp grids with tactile interactive switches.',
          'Combine with High-Density Bento (style-06) -> combo-01 for executive KPI overviews.',
          'Combine with Command Palette (style-19) -> combo-25 for keyboard-first power-user tools.',
        ],
        whenToAvoid: [
          'Avoid for playful consumer apps, entertainment platforms, or brand campaigns relying on rich illustration and emotion.',
          'Avoid when copy lengths vary wildly across sibling cards without truncation or editorial discipline.',
        ],
        keyDesignDecisions: [
          'Enforcing a strict 8px spacing scale and 1px #D9D9D5 hairlines instead of shadows.',
          'Using tabular-nums on every metric, chart tick, and table column so numbers align vertically.',
          'Restraining accent usage to Swiss Red (#E53935) and Muted Blue (#345B8C) on a neutral #F7F7F4 canvas.',
        ],
      },
    },
  },
  {
    id: 'style-02',
    kind: 'style',
    name: 'Neo-Brutalist Utility',
    category: 'Fundamental',
    status: 'planned',
    description: 'High-contrast borders, hard offset shadows, raw monospace labels, and bold primary accents.',
    tags: ['brutalist', 'borders', 'high-contrast'],
  },
  {
    id: 'style-03',
    kind: 'style',
    name: 'Soft Tactile Neumorphism',
    category: 'Fundamental',
    status: 'planned',
    description: 'Extruded and inset dual-shadow surfaces on a unified low-contrast matte canvas.',
    tags: ['shadows', 'tactile', 'soft'],
  },
  {
    id: 'style-04',
    kind: 'style',
    name: 'Frosted Glassmorphism',
    category: 'Fundamental',
    status: 'planned',
    description: 'Translucent layered panels with backdrop blur, specular top borders, and ambient depth.',
    tags: ['backdrop-filter', 'glass', 'translucent'],
  },
  {
    id: 'style-05',
    kind: 'style',
    name: 'Editorial Magazine Layout',
    category: 'Fundamental',
    status: 'planned',
    description: 'Serif display headlines paired with multi-column body flow and pull-quote callouts.',
    tags: ['editorial', 'serif', 'columns'],
  },
  {
    id: 'style-06',
    kind: 'style',
    name: 'High-Density Bento Dashboard',
    category: 'Fundamental',
    status: 'planned',
    description: 'Compact bento-box card matrix optimized for rapid scanning and KPI comparisons.',
    tags: ['bento', 'dashboard', 'cards'],
  },

  // Animation (6)
  {
    id: 'style-07',
    kind: 'style',
    name: 'Spring Physics Micro-Interactions',
    category: 'Animation',
    status: 'planned',
    description: 'Overshoot cubic-bezier and spring-like state transitions on buttons, toggles, and pills.',
    tags: ['spring', 'micro-interaction', 'transitions'],
  },
  {
    id: 'style-08',
    kind: 'style',
    name: 'Kinetic Staggered List Reveal',
    category: 'Animation',
    status: 'planned',
    description: 'Choreographed CSS custom-property delay cascades for list and table row entrances.',
    tags: ['stagger', 'keyframes', 'entrance'],
  },
  {
    id: 'style-09',
    kind: 'style',
    name: 'Morphing Layout Pill Tabs',
    category: 'Animation',
    status: 'planned',
    description: 'Smoothly gliding active indicator pill with measured width and position transitions.',
    tags: ['tabs', 'morph', 'indicator'],
  },
  {
    id: 'style-10',
    kind: 'style',
    name: 'Scroll-Linked Progress & Parallax',
    category: 'Animation',
    status: 'planned',
    description: 'Scroll-driven progress bars and layered element velocity shifts inside a local scroller.',
    tags: ['scroll', 'parallax', 'timeline'],
  },
  {
    id: 'style-11',
    kind: 'style',
    name: 'Liquid SVG Path Morphing',
    category: 'Animation',
    status: 'planned',
    description: 'Organic SVG blob and wave transitions for state changes and loading indicators.',
    tags: ['svg', 'liquid', 'morph'],
  },
  {
    id: 'style-12',
    kind: 'style',
    name: 'Kinetic Typography Ticker',
    category: 'Animation',
    status: 'planned',
    description: 'Variable-weight and variable-tracking text animations with reduced-motion fallback.',
    tags: ['typography', 'kinetic', 'marquee'],
  },

  // 3D (6)
  {
    id: 'style-13',
    kind: 'style',
    name: 'Perspective Tilt Card Matrix',
    category: '3D',
    status: 'planned',
    description: 'Pointer-tracked 3D rotateX/rotateY cards with dynamic specular glare highlights.',
    tags: ['perspective', 'tilt', 'pointer'],
  },
  {
    id: 'style-14',
    kind: 'style',
    name: 'Isometric Stacked Layers',
    category: '3D',
    status: 'planned',
    description: 'CSS 3D isometric exploded-stack cards demonstrating z-axis elevation on hover.',
    tags: ['isometric', 'z-depth', 'layers'],
  },
  {
    id: 'style-15',
    kind: 'style',
    name: '3D Flipping Flashcard Deck',
    category: '3D',
    status: 'planned',
    description: 'Hardware-accelerated backface-visibility 180-degree card flips for front/back data.',
    tags: ['flip', 'backface', 'card'],
  },
  {
    id: 'style-16',
    kind: 'style',
    name: 'Rotating CSS Cube Showcase',
    category: '3D',
    status: 'planned',
    description: 'Six-faced interactive CSS 3D cube with face-snap controls and smooth orbit rotation.',
    tags: ['cube', 'transform-style', '3d'],
  },
  {
    id: 'style-17',
    kind: 'style',
    name: 'Layered Depth Parallax Stage',
    category: '3D',
    status: 'planned',
    description: 'Multi-plane translateZ stage reacting to cursor coordinates within the sandbox.',
    tags: ['depth', 'parallax', 'stage'],
  },
  {
    id: 'style-18',
    kind: 'style',
    name: '3D Carousel Ring Selector',
    category: '3D',
    status: 'planned',
    description: 'Cylindrical 3D ring of cards with keyboard and button step navigation.',
    tags: ['carousel', 'ring', '3d'],
  },

  // Specialised (6)
  {
    id: 'style-19',
    kind: 'style',
    name: 'Command Palette Spotlight UI',
    category: 'Specialised',
    status: 'planned',
    description: 'Keyboard-first fuzzy command launcher with grouped actions and shortcut hints.',
    tags: ['command-palette', 'keyboard', 'search'],
  },
  {
    id: 'style-20',
    kind: 'style',
    name: 'Terminal & Monospace Inspector',
    category: 'Specialised',
    status: 'planned',
    description: 'Developer-grade CLI log viewer with syntax-tinted tokens and structured JSON tree.',
    tags: ['terminal', 'monospace', 'inspector'],
  },
  {
    id: 'style-21',
    kind: 'style',
    name: 'Kanban Drag-Free Workflow Board',
    category: 'Specialised',
    status: 'planned',
    description: 'Multi-column status board with accessible keyboard move controls and WIP counters.',
    tags: ['kanban', 'workflow', 'columns'],
  },
  {
    id: 'style-22',
    kind: 'style',
    name: 'Data-Dense Financial Ticker Grid',
    category: 'Specialised',
    status: 'planned',
    description: 'Tabular-nums data grid with inline sparklines, delta badges, and sticky headers.',
    tags: ['table', 'sparklines', 'tabular'],
  },
  {
    id: 'style-23',
    kind: 'style',
    name: 'Timeline & Audit Event Stream',
    category: 'Specialised',
    status: 'planned',
    description: 'Chronological vertical activity rail with expandable payload diffs and severity chips.',
    tags: ['timeline', 'audit', 'events'],
  },
  {
    id: 'style-24',
    kind: 'style',
    name: 'Accessible High-Contrast Mode',
    category: 'Specialised',
    status: 'planned',
    description: 'WCAG AAA contrast ratios, explicit focus rings, and zero-ambiguity icon+text controls.',
    tags: ['a11y', 'wcag-aaa', 'focus'],
  },

  // Experimental (6)
  {
    id: 'style-25',
    kind: 'style',
    name: 'Mesh Gradient Aurora Canvas',
    category: 'Experimental',
    status: 'planned',
    description: 'Animated multi-stop radial mesh gradients with subtle noise grain overlay.',
    tags: ['aurora', 'gradient', 'noise'],
  },
  {
    id: 'style-26',
    kind: 'style',
    name: 'CRT Scanline Retro Synth',
    category: 'Experimental',
    status: 'planned',
    description: 'Phosphor glow typography, subtle scanline overlay, and retro vector framing.',
    tags: ['retro', 'crt', 'synth'],
  },
  {
    id: 'style-27',
    kind: 'style',
    name: 'Magnetic Cursor Repulsion Grid',
    category: 'Experimental',
    status: 'planned',
    description: 'Matrix of interactive nodes that smoothly displace and scale near the pointer.',
    tags: ['magnetic', 'canvas', 'interactive'],
  },
  {
    id: 'style-28',
    kind: 'style',
    name: 'Generative SVG Constellation',
    category: 'Experimental',
    status: 'planned',
    description: 'Procedural node-link SVG graph with gentle orbital drift and node inspection.',
    tags: ['svg', 'generative', 'graph'],
  },
  {
    id: 'style-29',
    kind: 'style',
    name: 'Cyberpunk HUD Telemetry Frame',
    category: 'Experimental',
    status: 'planned',
    description: 'Chamfered clip-path corners, neon status ticks, and live-updating gauge arcs.',
    tags: ['hud', 'clip-path', 'telemetry'],
  },
  {
    id: 'style-30',
    kind: 'style',
    name: 'Paper Craft Cutout Elevation',
    category: 'Experimental',
    status: 'planned',
    description: 'Warm tactile paper grain textures with stacked deckle-like shadow layers.',
    tags: ['paper', 'craft', 'texture'],
  },

  // Hybrid (6)
  {
    id: 'style-31',
    kind: 'style',
    name: 'Glassmorphic Bento Grid',
    category: 'Hybrid',
    status: 'planned',
    description: 'Combines frosted translucent panels with compact bento KPI module sizing.',
    tags: ['glass', 'bento', 'hybrid'],
  },
  {
    id: 'style-32',
    kind: 'style',
    name: 'Brutalist Kinetic Typography',
    category: 'Hybrid',
    status: 'planned',
    description: 'Merges raw neo-brutalist framing with bold animated headline transitions.',
    tags: ['brutalist', 'kinetic', 'typography'],
  },
  {
    id: 'style-33',
    kind: 'style',
    name: 'Swiss Grid + Spring Controls',
    category: 'Hybrid',
    status: 'planned',
    description: 'Disciplined Swiss layout paired with lively spring-physics interactive switches.',
    tags: ['swiss', 'spring', 'controls'],
  },
  {
    id: 'style-34',
    kind: 'style',
    name: '3D Isometric Command Center',
    category: 'Hybrid',
    status: 'planned',
    description: 'Isometric perspective cards integrated with a keyboard-first command palette.',
    tags: ['isometric', 'command', '3d'],
  },
  {
    id: 'style-35',
    kind: 'style',
    name: 'Aurora Frosted Telemetry HUD',
    category: 'Hybrid',
    status: 'planned',
    description: 'Ambient mesh gradient backdrop beneath frosted glass telemetry cards.',
    tags: ['aurora', 'glass', 'telemetry'],
  },
  {
    id: 'style-36',
    kind: 'style',
    name: 'Editorial Timeline & Micro-Motion',
    category: 'Hybrid',
    status: 'planned',
    description: 'Magazine-grade serif typography combined with staggered chronological reveals.',
    tags: ['editorial', 'timeline', 'motion'],
  },
];

// 48 Curated UI Combinations (8 per category across all 6 categories)
export const CURATED_COMBINATIONS = [
  // Fundamental Combinations (8)
  {
    id: 'combo-01',
    kind: 'combination',
    name: 'Swiss Bento Executive',
    category: 'Fundamental',
    status: 'planned',
    description: 'Minimalist Swiss Grid structure paired with High-Density Bento Dashboard cards.',
    baseStyles: ['style-01', 'style-06'],
    tags: ['swiss', 'bento', 'executive'],
  },
  {
    id: 'combo-02',
    kind: 'combination',
    name: 'Brutalist Editorial Zine',
    category: 'Fundamental',
    status: 'planned',
    description: 'Neo-Brutalist Utility borders combined with Editorial Magazine Layout typography.',
    baseStyles: ['style-02', 'style-05'],
    tags: ['brutalist', 'editorial', 'zine'],
  },
  {
    id: 'combo-03',
    kind: 'combination',
    name: 'Frosted Swiss Surface',
    category: 'Fundamental',
    status: 'planned',
    description: 'Frosted Glassmorphism panels anchored on a strict Minimalist Swiss Grid.',
    baseStyles: ['style-04', 'style-01'],
    tags: ['glass', 'swiss', 'clean'],
  },
  {
    id: 'combo-04',
    kind: 'combination',
    name: 'Tactile Neumorphic Bento',
    category: 'Fundamental',
    status: 'planned',
    description: 'Soft Tactile Neumorphism elevation applied to a Bento Dashboard layout.',
    baseStyles: ['style-03', 'style-06'],
    tags: ['neumorphism', 'bento', 'soft'],
  },
  {
    id: 'combo-05',
    kind: 'combination',
    name: 'Glassmorphic Editorial Reader',
    category: 'Fundamental',
    status: 'planned',
    description: 'Translucent floating table-of-contents bar over an Editorial Magazine article.',
    baseStyles: ['style-04', 'style-05'],
    tags: ['glass', 'editorial', 'reader'],
  },
  {
    id: 'combo-06',
    kind: 'combination',
    name: 'Brutalist Bento Matrix',
    category: 'Fundamental',
    status: 'planned',
    description: 'Hard-edged Neo-Brutalist cards arranged in an asymmetric Bento grid.',
    baseStyles: ['style-02', 'style-06'],
    tags: ['brutalist', 'bento', 'grid'],
  },
  {
    id: 'combo-07',
    kind: 'combination',
    name: 'Soft Swiss Control Deck',
    category: 'Fundamental',
    status: 'planned',
    description: 'Minimalist Swiss Grid spacing with Soft Tactile Neumorphism input controls.',
    baseStyles: ['style-01', 'style-03'],
    tags: ['swiss', 'neumorphism', 'controls'],
  },
  {
    id: 'combo-08',
    kind: 'combination',
    name: 'Layered Glass Bento Trio',
    category: 'Fundamental',
    status: 'planned',
    description: 'Three-tier Frosted Glassmorphism cards inside a High-Density Bento Dashboard.',
    baseStyles: ['style-04', 'style-06', 'style-01'],
    tags: ['glass', 'bento', 'layered'],
  },

  // Animation Combinations (8)
  {
    id: 'combo-09',
    kind: 'combination',
    name: 'Spring Bento Workspace',
    category: 'Animation',
    status: 'planned',
    description: 'High-Density Bento cards enhanced with Spring Physics Micro-Interactions.',
    baseStyles: ['style-06', 'style-07'],
    tags: ['spring', 'bento', 'interactive'],
  },
  {
    id: 'combo-10',
    kind: 'combination',
    name: 'Staggered Swiss Feed',
    category: 'Animation',
    status: 'planned',
    description: 'Minimalist Swiss Grid rows animated with Kinetic Staggered List Reveals.',
    baseStyles: ['style-01', 'style-08'],
    tags: ['stagger', 'swiss', 'feed'],
  },
  {
    id: 'combo-11',
    kind: 'combination',
    name: 'Morphing Glass Navigation',
    category: 'Animation',
    status: 'planned',
    description: 'Frosted Glassmorphism toolbar with Morphing Layout Pill Tabs.',
    baseStyles: ['style-04', 'style-09'],
    tags: ['morph', 'glass', 'navigation'],
  },
  {
    id: 'combo-12',
    kind: 'combination',
    name: 'Editorial Scroll Story',
    category: 'Animation',
    status: 'planned',
    description: 'Editorial Magazine Layout driven by Scroll-Linked Progress & Parallax.',
    baseStyles: ['style-05', 'style-10'],
    tags: ['editorial', 'scroll', 'story'],
  },
  {
    id: 'combo-13',
    kind: 'combination',
    name: 'Liquid Spring Loader Kit',
    category: 'Animation',
    status: 'planned',
    description: 'Liquid SVG Path Morphing paired with Spring Physics state badges.',
    baseStyles: ['style-11', 'style-07'],
    tags: ['liquid', 'spring', 'svg'],
  },
  {
    id: 'combo-14',
    kind: 'combination',
    name: 'Kinetic Brutalist Poster',
    category: 'Animation',
    status: 'planned',
    description: 'Neo-Brutalist Utility layout powered by a Kinetic Typography Ticker.',
    baseStyles: ['style-02', 'style-12'],
    tags: ['brutalist', 'kinetic', 'poster'],
  },
  {
    id: 'combo-15',
    kind: 'combination',
    name: 'Staggered Morphing Tabs',
    category: 'Animation',
    status: 'planned',
    description: 'Morphing Layout Pill Tabs that trigger Kinetic Staggered List Reveals.',
    baseStyles: ['style-09', 'style-08'],
    tags: ['tabs', 'stagger', 'choreography'],
  },
  {
    id: 'combo-16',
    kind: 'combination',
    name: 'Scroll-Linked Liquid Header',
    category: 'Animation',
    status: 'planned',
    description: 'Scroll-Linked Progress bar combined with Liquid SVG Path Morphing accents.',
    baseStyles: ['style-10', 'style-11'],
    tags: ['scroll', 'liquid', 'header'],
  },

  // 3D Combinations (8)
  {
    id: 'combo-17',
    kind: 'combination',
    name: 'Glassmorphic 3D Tilt Cards',
    category: '3D',
    status: 'planned',
    description: 'Frosted Glassmorphism surfaces with Perspective Tilt Card Matrix tracking.',
    baseStyles: ['style-04', 'style-13'],
    tags: ['glass', 'tilt', '3d'],
  },
  {
    id: 'combo-18',
    kind: 'combination',
    name: 'Isometric Swiss Architecture',
    category: '3D',
    status: 'planned',
    description: 'Isometric Stacked Layers styled with Minimalist Swiss Grid typography.',
    baseStyles: ['style-14', 'style-01'],
    tags: ['isometric', 'swiss', 'architecture'],
  },
  {
    id: 'combo-19',
    kind: 'combination',
    name: 'Spring 3D Flip Deck',
    category: '3D',
    status: 'planned',
    description: '3D Flipping Flashcard Deck with Spring Physics Micro-Interaction detents.',
    baseStyles: ['style-15', 'style-07'],
    tags: ['flip', 'spring', '3d'],
  },
  {
    id: 'combo-20',
    kind: 'combination',
    name: 'Brutalist Rotating Cube',
    category: '3D',
    status: 'planned',
    description: 'Rotating CSS Cube Showcase with high-contrast Neo-Brutalist face panels.',
    baseStyles: ['style-16', 'style-02'],
    tags: ['cube', 'brutalist', '3d'],
  },
  {
    id: 'combo-21',
    kind: 'combination',
    name: 'Depth Parallax Glass Stage',
    category: '3D',
    status: 'planned',
    description: 'Layered Depth Parallax Stage composed of translucent Glassmorphic planes.',
    baseStyles: ['style-17', 'style-04'],
    tags: ['parallax', 'glass', 'depth'],
  },
  {
    id: 'combo-22',
    kind: 'combination',
    name: 'Editorial 3D Ring Gallery',
    category: '3D',
    status: 'planned',
    description: '3D Carousel Ring Selector displaying Editorial Magazine feature cards.',
    baseStyles: ['style-18', 'style-05'],
    tags: ['carousel', 'editorial', '3d'],
  },
  {
    id: 'combo-23',
    kind: 'combination',
    name: 'Isometric Bento Overview',
    category: '3D',
    status: 'planned',
    description: 'Isometric Stacked Layers presenting High-Density Bento Dashboard metrics.',
    baseStyles: ['style-14', 'style-06'],
    tags: ['isometric', 'bento', 'metrics'],
  },
  {
    id: 'combo-24',
    kind: 'combination',
    name: 'Tilted Staggered Showcase',
    category: '3D',
    status: 'planned',
    description: 'Perspective Tilt Card Matrix entering with Kinetic Staggered List Reveals.',
    baseStyles: ['style-13', 'style-08'],
    tags: ['tilt', 'stagger', 'showcase'],
  },

  // Specialised Combinations (8)
  {
    id: 'combo-25',
    kind: 'combination',
    name: 'Spotlight Swiss Command',
    category: 'Specialised',
    status: 'planned',
    description: 'Command Palette Spotlight UI styled with Minimalist Swiss Grid precision.',
    baseStyles: ['style-19', 'style-01'],
    tags: ['command-palette', 'swiss', 'keyboard'],
  },
  {
    id: 'combo-26',
    kind: 'combination',
    name: 'Terminal Audit Stream',
    category: 'Specialised',
    status: 'planned',
    description: 'Terminal & Monospace Inspector paired with Timeline & Audit Event Stream.',
    baseStyles: ['style-20', 'style-23'],
    tags: ['terminal', 'audit', 'logs'],
  },
  {
    id: 'combo-27',
    kind: 'combination',
    name: 'Spring Kanban Board',
    category: 'Specialised',
    status: 'planned',
    description: 'Kanban Drag-Free Workflow Board with Spring Physics status transitions.',
    baseStyles: ['style-21', 'style-07'],
    tags: ['kanban', 'spring', 'workflow'],
  },
  {
    id: 'combo-28',
    kind: 'combination',
    name: 'Accessible Financial Grid',
    category: 'Specialised',
    status: 'planned',
    description: 'Data-Dense Financial Ticker Grid built with WCAG AAA High-Contrast Mode.',
    baseStyles: ['style-22', 'style-24'],
    tags: ['financial', 'a11y', 'grid'],
  },
  {
    id: 'combo-29',
    kind: 'combination',
    name: 'Glassmorphic Command Launcher',
    category: 'Specialised',
    status: 'planned',
    description: 'Command Palette Spotlight UI rendered on a Frosted Glassmorphism backdrop.',
    baseStyles: ['style-19', 'style-04'],
    tags: ['command-palette', 'glass', 'modal'],
  },
  {
    id: 'combo-30',
    kind: 'combination',
    name: 'Staggered Audit Timeline',
    category: 'Specialised',
    status: 'planned',
    description: 'Timeline & Audit Event Stream with Kinetic Staggered List Reveals.',
    baseStyles: ['style-23', 'style-08'],
    tags: ['timeline', 'stagger', 'events'],
  },
  {
    id: 'combo-31',
    kind: 'combination',
    name: 'Brutalist Kanban Tracker',
    category: 'Specialised',
    status: 'planned',
    description: 'Kanban Drag-Free Workflow Board styled with Neo-Brutalist Utility contrast.',
    baseStyles: ['style-21', 'style-02'],
    tags: ['kanban', 'brutalist', 'board'],
  },
  {
    id: 'combo-32',
    kind: 'combination',
    name: 'High-Contrast Command Inspector',
    category: 'Specialised',
    status: 'planned',
    description: 'Accessible High-Contrast Mode applied to Terminal & Command Palette tools.',
    baseStyles: ['style-24', 'style-19', 'style-20'],
    tags: ['a11y', 'terminal', 'command'],
  },

  // Experimental Combinations (8)
  {
    id: 'combo-33',
    kind: 'combination',
    name: 'Aurora Glass Canvas',
    category: 'Experimental',
    status: 'planned',
    description: 'Mesh Gradient Aurora Canvas supporting floating Frosted Glassmorphism cards.',
    baseStyles: ['style-25', 'style-04'],
    tags: ['aurora', 'glass', 'ambient'],
  },
  {
    id: 'combo-34',
    kind: 'combination',
    name: 'CRT Synth Terminal',
    category: 'Experimental',
    status: 'planned',
    description: 'CRT Scanline Retro Synth effects layered over a Terminal Inspector.',
    baseStyles: ['style-26', 'style-20'],
    tags: ['crt', 'terminal', 'retro'],
  },
  {
    id: 'combo-35',
    kind: 'combination',
    name: 'Magnetic Constellation Stage',
    category: 'Experimental',
    status: 'planned',
    description: 'Magnetic Cursor Repulsion Grid combined with Generative SVG Constellation.',
    baseStyles: ['style-27', 'style-28'],
    tags: ['magnetic', 'constellation', 'svg'],
  },
  {
    id: 'combo-36',
    kind: 'combination',
    name: 'Cyberpunk Telemetry Grid',
    category: 'Experimental',
    status: 'planned',
    description: 'Cyberpunk HUD Telemetry Frame displaying Data-Dense Ticker metrics.',
    baseStyles: ['style-29', 'style-22'],
    tags: ['cyberpunk', 'telemetry', 'hud'],
  },
  {
    id: 'combo-37',
    kind: 'combination',
    name: 'Paper Craft Editorial',
    category: 'Experimental',
    status: 'planned',
    description: 'Paper Craft Cutout Elevation applied to an Editorial Magazine Layout.',
    baseStyles: ['style-30', 'style-05'],
    tags: ['paper', 'editorial', 'texture'],
  },
  {
    id: 'combo-38',
    kind: 'combination',
    name: 'Aurora Liquid Hero',
    category: 'Experimental',
    status: 'planned',
    description: 'Mesh Gradient Aurora Canvas with Liquid SVG Path Morphing focal shapes.',
    baseStyles: ['style-25', 'style-11'],
    tags: ['aurora', 'liquid', 'svg'],
  },
  {
    id: 'combo-39',
    kind: 'combination',
    name: 'Retro Synth Kinetic Ticker',
    category: 'Experimental',
    status: 'planned',
    description: 'CRT Scanline Retro Synth paired with a Kinetic Typography Ticker.',
    baseStyles: ['style-26', 'style-12'],
    tags: ['crt', 'kinetic', 'ticker'],
  },
  {
    id: 'combo-40',
    kind: 'combination',
    name: '3D Cyberpunk HUD Tilt',
    category: 'Experimental',
    status: 'planned',
    description: 'Cyberpunk HUD Telemetry Frame mounted on Perspective Tilt 3D cards.',
    baseStyles: ['style-29', 'style-13'],
    tags: ['cyberpunk', 'tilt', '3d'],
  },

  // Hybrid Combinations (8)
  {
    id: 'combo-41',
    kind: 'combination',
    name: 'Glassmorphic Bento + Morphing Tabs',
    category: 'Hybrid',
    status: 'planned',
    description: 'Glassmorphic Bento Grid navigated via Morphing Layout Pill Tabs.',
    baseStyles: ['style-31', 'style-09'],
    tags: ['glass', 'bento', 'tabs'],
  },
  {
    id: 'combo-42',
    kind: 'combination',
    name: 'Brutalist Kinetic + Command Palette',
    category: 'Hybrid',
    status: 'planned',
    description: 'Brutalist Kinetic Typography paired with a Command Palette Spotlight UI.',
    baseStyles: ['style-32', 'style-19'],
    tags: ['brutalist', 'kinetic', 'command'],
  },
  {
    id: 'combo-43',
    kind: 'combination',
    name: 'Swiss Spring + Financial Grid',
    category: 'Hybrid',
    status: 'planned',
    description: 'Swiss Grid + Spring Controls driving a Data-Dense Financial Ticker Grid.',
    baseStyles: ['style-33', 'style-22'],
    tags: ['swiss', 'spring', 'financial'],
  },
  {
    id: 'combo-44',
    kind: 'combination',
    name: 'Isometric Command + Staggered Reveal',
    category: 'Hybrid',
    status: 'planned',
    description: '3D Isometric Command Center animated with Kinetic Staggered List Reveals.',
    baseStyles: ['style-34', 'style-08'],
    tags: ['isometric', 'command', 'stagger'],
  },
  {
    id: 'combo-45',
    kind: 'combination',
    name: 'Aurora Telemetry + 3D Depth',
    category: 'Hybrid',
    status: 'planned',
    description: 'Aurora Frosted Telemetry HUD suspended on a Layered Depth Parallax Stage.',
    baseStyles: ['style-35', 'style-17'],
    tags: ['aurora', 'telemetry', 'parallax'],
  },
  {
    id: 'combo-46',
    kind: 'combination',
    name: 'Editorial Timeline + Scroll Progress',
    category: 'Hybrid',
    status: 'planned',
    description: 'Editorial Timeline & Micro-Motion synchronized with Scroll-Linked Progress.',
    baseStyles: ['style-36', 'style-10'],
    tags: ['editorial', 'timeline', 'scroll'],
  },
  {
    id: 'combo-47',
    kind: 'combination',
    name: 'Accessible Aurora Glass System',
    category: 'Hybrid',
    status: 'planned',
    description: 'Aurora Frosted Telemetry HUD hardened with WCAG AAA High-Contrast Mode.',
    baseStyles: ['style-35', 'style-24'],
    tags: ['aurora', 'a11y', 'contrast'],
  },
  {
    id: 'combo-48',
    kind: 'combination',
    name: 'Paper Craft Swiss Spring Kit',
    category: 'Hybrid',
    status: 'planned',
    description: 'Paper Craft Cutout Elevation combined with Swiss Grid + Spring Controls.',
    baseStyles: ['style-30', 'style-33'],
    tags: ['paper', 'swiss', 'spring'],
  },
];

export const ALL_EXPERIMENTS = [...INDIVIDUAL_STYLES, ...CURATED_COMBINATIONS];

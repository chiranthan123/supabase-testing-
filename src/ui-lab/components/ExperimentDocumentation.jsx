import { useState, useRef } from 'react';
import {
  BookOpen,
  ShieldCheck,
  Layers,
  Accessibility,
  Copy,
  Check,
  Palette,
  Briefcase,
  AlertTriangle,
  Code2,
  Sparkles,
  FileCode2,
  Scale,
} from 'lucide-react';
import { LAB_STATUSES } from '../data/experimentsCatalogue';

function CopyButton({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } finally {
        textarea.remove();
      }
    }
  };

  return (
    <button
      type="button"
      className="btn btn-secondary btn-sm uilab-copy-btn"
      onClick={handleCopy}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      <span>{copied ? 'Copied!' : label}</span>
    </button>
  );
}

function BulletList({ items }) {
  if (!items?.length) return null;
  return (
    <ul className="uilab-doc-bullets">
      {items.map((item, idx) => (
        <li key={idx}>{item}</li>
      ))}
    </ul>
  );
}

export default function ExperimentDocumentation({ experiment, onOpenFullScreen }) {
  const sectionRefs = useRef({});

  if (!experiment) {
    return (
      <div className="uilab-empty-box">
        <BookOpen size={28} />
        <p>Select an experiment from the catalogue to inspect its documentation.</p>
      </div>
    );
  }

  const doc = experiment.documentation || null;

  const tocSections = [
    { id: 'overview', label: 'Overview', available: true },
    { id: 'designIdentity', label: 'A. Design Identity', available: Boolean(doc?.designIdentity) },
    { id: 'practicalApplications', label: 'B. Applications', available: Boolean(doc?.practicalApplications) },
    { id: 'limitations', label: 'C. Limitations', available: Boolean(doc?.limitations) },
    { id: 'implementation', label: 'D. Implementation', available: Boolean(doc?.implementation) },
    { id: 'aiPrompt', label: 'E. AI Prompt', available: Boolean(doc?.aiPrompt) },
    { id: 'promptExamples', label: 'F. Prompt Examples', available: Boolean(doc?.promptExamples?.length) },
    { id: 'evaluation', label: 'G. Evaluation', available: Boolean(doc?.evaluation) },
  ].filter((item) => item.available);

  const scrollToSection = (sectionId) => {
    const node = sectionRefs.current[sectionId];
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <article className="uilab-doc-panel" aria-label={`Documentation for ${experiment.name}`}>
      <div
        className="uilab-doc-header"
        ref={(el) => {
          sectionRefs.current.overview = el;
        }}
      >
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

      {tocSections.length > 1 && (
        <nav className="uilab-doc-toc" aria-label="Documentation sections">
          {tocSections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className="uilab-toc-btn"
              onClick={() => scrollToSection(sec.id)}
            >
              {sec.label}
            </button>
          ))}
        </nav>
      )}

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

      {/* A. Design Identity */}
      {doc?.designIdentity && (
        <section
          className="uilab-doc-section"
          ref={(el) => {
            sectionRefs.current.designIdentity = el;
          }}
        >
          <div className="uilab-doc-section-title">
            <Palette size={18} />
            <h3>A. Design Identity</h3>
          </div>
          <div className="uilab-doc-specs">
            <div className="uilab-doc-spec-card">
              <h4>Design Philosophy</h4>
              <p>{doc.designIdentity.philosophy}</p>
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Historical & Conceptual Background</h4>
              <p>{doc.designIdentity.historicalContext}</p>
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Visual Characteristics</h4>
              <BulletList items={doc.designIdentity.visualCharacteristics} />
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Core Principles</h4>
              <BulletList items={doc.designIdentity.corePrinciples} />
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Typography</h4>
              <p>{doc.designIdentity.typography}</p>
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Colour System</h4>
              <p className="uilab-doc-subcopy">{doc.designIdentity.colourSystem}</p>
              <div className="uilab-swatch-list">
                {(doc.designIdentity.palette || []).map((swatch) => (
                  <div key={swatch.hex} className="uilab-swatch-item">
                    <span
                      className="uilab-swatch-box"
                      style={{ backgroundColor: swatch.hex }}
                      aria-hidden="true"
                    />
                    <span>{swatch.name}</span>
                    <code>{swatch.hex}</code>
                  </div>
                ))}
              </div>
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Spacing & Layout</h4>
              <p>{doc.designIdentity.spacingAndLayout}</p>
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Component Characteristics</h4>
              <p>{doc.designIdentity.componentCharacteristics}</p>
            </div>
          </div>
        </section>
      )}

      {/* B. Practical Applications */}
      {doc?.practicalApplications && (
        <section
          className="uilab-doc-section"
          ref={(el) => {
            sectionRefs.current.practicalApplications = el;
          }}
        >
          <div className="uilab-doc-section-title">
            <Briefcase size={18} />
            <h3>B. Practical Applications</h3>
          </div>
          <div className="uilab-doc-specs">
            <div className="uilab-doc-spec-card">
              <h4>Best-Fit Industries</h4>
              <BulletList items={doc.practicalApplications.industries} />
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Business & Product Types</h4>
              <BulletList items={doc.practicalApplications.businessTypes} />
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Application Types</h4>
              <BulletList items={doc.practicalApplications.applicationTypes} />
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Suitable Pages & Interface Components</h4>
              <BulletList items={doc.practicalApplications.suitablePagesAndComponents} />
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Realistic Use Cases</h4>
              <BulletList items={doc.practicalApplications.useCases} />
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Example Products & Interfaces</h4>
              <BulletList items={doc.practicalApplications.productExamples} />
            </div>
          </div>
        </section>
      )}

      {/* C. Limitations */}
      {doc?.limitations && (
        <section
          className="uilab-doc-section"
          ref={(el) => {
            sectionRefs.current.limitations = el;
          }}
        >
          <div className="uilab-doc-section-title">
            <AlertTriangle size={18} />
            <h3>C. Limitations & Trade-offs</h3>
          </div>
          <div className="uilab-doc-specs">
            <div className="uilab-doc-spec-card">
              <h4>Advantages</h4>
              <BulletList items={doc.limitations.advantages} />
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Disadvantages</h4>
              <BulletList items={doc.limitations.disadvantages} />
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Accessibility Considerations</h4>
              <p>{doc.limitations.accessibilityConsiderations}</p>
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Performance Considerations</h4>
              <p>{doc.limitations.performanceConsiderations}</p>
            </div>
            <div className="uilab-doc-spec-card">
              <h4>When Not to Use</h4>
              <BulletList items={doc.limitations.whenNotToUse} />
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Common Design Mistakes</h4>
              <BulletList items={doc.limitations.commonMistakes} />
            </div>
          </div>
        </section>
      )}

      {/* D. Implementation */}
      {doc?.implementation && (
        <section
          className="uilab-doc-section"
          ref={(el) => {
            sectionRefs.current.implementation = el;
          }}
        >
          <div className="uilab-doc-section-title">
            <Code2 size={18} />
            <h3>D. Implementation Guide</h3>
          </div>
          <div className="uilab-doc-specs">
            <div className="uilab-doc-spec-card">
              <h4>HTML Structure</h4>
              <p>{doc.implementation.htmlStructure}</p>
            </div>
            <div className="uilab-doc-spec-card">
              <h4>CSS Techniques</h4>
              <p>{doc.implementation.cssTechniques}</p>
            </div>
            <div className="uilab-doc-spec-card">
              <h4>React Considerations</h4>
              <p>{doc.implementation.reactConsiderations}</p>
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Responsive Layout Strategy</h4>
              <p>{doc.implementation.responsiveStrategy}</p>
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Animation Guidance</h4>
              <p>{doc.implementation.animationGuidance}</p>
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Accessibility & Browser Compatibility</h4>
              <p>{doc.implementation.accessibilityRequirements}</p>
              <p className="uilab-doc-subcopy">{doc.implementation.browserCompatibility}</p>
            </div>
          </div>

          {doc.implementation.codeSnippet && (
            <div className="uilab-code-block-wrap">
              <div className="uilab-code-header">
                <span>Reference CSS Grid & Token Snippet</span>
                <CopyButton text={doc.implementation.codeSnippet} label="Copy Code" />
              </div>
              <pre className="uilab-code-block">
                <code>{doc.implementation.codeSnippet}</code>
              </pre>
            </div>
          )}
        </section>
      )}

      {/* E. AI Design Prompt */}
      {doc?.aiPrompt && (
        <section
          className="uilab-doc-section"
          ref={(el) => {
            sectionRefs.current.aiPrompt = el;
          }}
        >
          <div className="uilab-doc-section-title">
            <Sparkles size={18} />
            <h3>E. Reusable AI Design Prompt Template</h3>
          </div>
          <div className="uilab-code-block-wrap">
            <div className="uilab-code-header">
              <span>Copy & customize placeholders for any project</span>
              <CopyButton text={doc.aiPrompt} label="Copy Prompt" />
            </div>
            <pre className="uilab-code-block uilab-prompt-block">
              <code>{doc.aiPrompt}</code>
            </pre>
          </div>
        </section>
      )}

      {/* F. Prompt Examples */}
      {doc?.promptExamples?.length > 0 && (
        <section
          className="uilab-doc-section"
          ref={(el) => {
            sectionRefs.current.promptExamples = el;
          }}
        >
          <div className="uilab-doc-section-title">
            <FileCode2 size={18} />
            <h3>F. Adapted Prompt Examples</h3>
          </div>
          <div className="uilab-examples-stack">
            {doc.promptExamples.map((example, idx) => (
              <div key={example.title} className="uilab-code-block-wrap">
                <div className="uilab-code-header">
                  <div>
                    <strong>
                      {idx + 1}. {example.title}
                    </strong>
                    {example.focus && (
                      <span className="uilab-example-focus"> — {example.focus}</span>
                    )}
                  </div>
                  <CopyButton text={example.prompt} label="Copy Example" />
                </div>
                <pre className="uilab-code-block uilab-prompt-block">
                  <code>{example.prompt}</code>
                </pre>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* G. Design Evaluation */}
      {doc?.evaluation && (
        <section
          className="uilab-doc-section"
          ref={(el) => {
            sectionRefs.current.evaluation = el;
          }}
        >
          <div className="uilab-doc-section-title">
            <Scale size={18} />
            <h3>G. Design Evaluation</h3>
          </div>
          <div className="uilab-doc-specs">
            <div className="uilab-doc-spec-card">
              <h4>When to Select This Style</h4>
              <BulletList items={doc.evaluation.whenToSelect} />
            </div>
            <div className="uilab-doc-spec-card">
              <h4>When to Combine With Another Style</h4>
              <BulletList items={doc.evaluation.whenToCombine} />
            </div>
            <div className="uilab-doc-spec-card">
              <h4>When to Avoid It</h4>
              <BulletList items={doc.evaluation.whenToAvoid} />
            </div>
            <div className="uilab-doc-spec-card">
              <h4>Highest-Impact Design Decisions</h4>
              <BulletList items={doc.evaluation.keyDesignDecisions} />
            </div>
          </div>
        </section>
      )}
    </article>
  );
}

"use client";
import { useState } from "react";
import Link from "next/link";
import Navbar from "./components/Navbar";

const features = [
  {
    href: "/merge",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="3" width="12" height="14" rx="2" fill="currentColor" opacity="0.25"/>
        <rect x="9" y="7" width="12" height="14" rx="2" fill="currentColor"/>
        <path d="M12 14h6M15 11v6" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    accent: "#ef4444",
    tint: "#fef2f2",
    title: "Merge PDF",
    desc: "Combine multiple PDF files into a single document.",
    details: ["Drag to reorder files", "Unlimited files", "Instant download"],
  },
  {
    href: "/split",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="3" width="7" height="18" rx="2" fill="currentColor" opacity="0.35"/>
        <rect x="13" y="3" width="7" height="18" rx="2" fill="currentColor"/>
        <path d="M6.5 8h2M15.5 8h2" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>
      </svg>
    ),
    accent: "#7c3aed",
    tint: "#f5f3ff",
    title: "Split PDF",
    desc: "Extract pages or split into separate files.",
    details: ["Page range selection", "Odd/Even pages", "One-click ZIP download"],
  },
  {
    href: "/compress",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3v7M12 21v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        <path d="M9 7l3-4 3 4M9 17l3 4 3-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <rect x="3" y="10.5" width="18" height="3" rx="1.5" fill="currentColor" opacity="0.3"/>
      </svg>
    ),
    accent: "#059669",
    tint: "#ecfdf5",
    title: "Compress PDF",
    desc: "Shrink file size while keeping quality sharp.",
    details: ["3 quality levels", "Up to 90% reduction", "Preview before saving"],
  },
  {
    href: "/organize",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="4" width="8" height="7" rx="1.5" fill="currentColor" opacity="0.3"/>
        <rect x="13" y="4" width="8" height="7" rx="1.5" fill="currentColor"/>
        <rect x="3" y="13" width="8" height="7" rx="1.5" fill="currentColor" opacity="0.3"/>
        <rect x="13" y="13" width="8" height="7" rx="1.5" fill="currentColor" opacity="0.65"/>
      </svg>
    ),
    accent: "#e11d48",
    tint: "#fff1f2",
    title: "Organize PDF",
    desc: "Reorder, rotate and delete pages visually.",
    details: ["Drag to reorder pages", "Rotate individual pages", "Delete unwanted pages"],
  },
  {
    href: "/rotate",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 8A8 8 0 1 0 21 13" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
        <path d="M20 3v5h-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    accent: "#ea580c",
    tint: "#fff7ed",
    title: "Rotate PDF",
    desc: "Fix upside-down pages in one click.",
    details: ["Rotate single pages", "Rotate all at once", "90°/180°/270° options"],
  },
  {
    href: "/img-to-pdf",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="4" width="14" height="12" rx="2" fill="currentColor" opacity="0.3"/>
        <circle cx="8" cy="8.5" r="1.6" fill="currentColor"/>
        <path d="M4 14l3.5-3.5L11 14l2.5-2.5L17 15v1H4z" fill="currentColor"/>
        <path d="M18 10v9M15 16l3 3 3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    accent: "#00a650",
    tint: "#ecfdf3",
    title: "IMG to PDF",
    desc: "Turn JPG, PNG or WebP images into a PDF.",
    details: ["Multiple images → 1 PDF", "A4/Letter/Fit sizing", "Portrait & Landscape"],
  },
  {
    href: "/pdf-to-image",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="4" width="12" height="16" rx="2" fill="currentColor" opacity="0.3"/>
        <path d="M6.5 9h5M6.5 13h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
        <rect x="12" y="9" width="9" height="11" rx="2" fill="currentColor"/>
        <circle cx="15.5" cy="13" r="1.3" fill="white"/>
        <path d="M12.5 18l3-3 2.5 2.5 1.5-1.5 1.5 1.5v.5a1 1 0 0 1-1 1h-6.5a1 1 0 0 1-1-1z" fill="white" opacity="0.9"/>
      </svg>
    ),
    accent: "#d97706",
    tint: "#fffbeb",
    title: "PDF to Image",
    desc: "Export pages as crisp PNG, JPG or WebP.",
    details: ["PNG/JPG/WebP output", "High-res 2x rendering", "Batch download as ZIP"],
  },
  {
    href: "/watermark",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="3" width="18" height="18" rx="2" fill="currentColor" opacity="0.3"/>
        <path d="M14 15L16 17L20 13L14 15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        <path d="M14 15L16 17L20 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        <path d="M16 17L20 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      </svg>
    ),
    accent: "#e11d48",
    tint: "#fef2f2",
    title: "Watermark PDF",
    desc: "Add text watermarks to your PDF pages.",
    details: ["Custom text & position", "Adjustable opacity & rotation", "Client-side processing"],
  },
];

const steps = [
  {
    title: "Drop your file",
    desc: "Drag & drop any PDF or image. Nothing leaves your device.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/>
      </svg>
    ),
  },
  {
    title: "Pick a tool",
    desc: "Merge, split, compress, rotate, convert, watermark — 8 tools, zero clutter.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.7 2.7-2.4-.6-.6-2.4z"/>
      </svg>
    ),
  },
  {
    title: "Download instantly",
    desc: "Get your finished file right away. No queues, no watermarks.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <path d="M7 10l5 5 5-5"/><path d="M12 15V3"/>
      </svg>
    ),
  },
];

const guarantees = [
  {
    title: "Free forever",
    desc: "Every tool, every feature. No paywalls, no trials, no credit cards — ever.",
  },
  {
    title: "No account needed",
    desc: "Open the site and start working. We don't ask who you are.",
  },
  {
    title: "No watermarks",
    desc: "Your output is clean and production-ready, exactly as it should be.",
  },
];

const privacyFeatures = [
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        <path d="M9 12l2 2 4-4"/>
      </svg>
    ),
    title: "100% Client-Side",
    desc: "All processing happens in your browser using WebAssembly. No server ever sees your files.",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="16" x2="12" y2="12"/>
        <line x1="12" y1="8" x2="12.01" y2="8"/>
      </svg>
    ),
    title: "Zero Uploads",
    desc: "Your documents never leave your computer. Close the tab and there's nothing to clean up.",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2"/>
        <path d="M8 21h8M12 17v4"/>
      </svg>
    ),
    title: "No Tracking",
    desc: "No analytics, no cookies, no fingerprinting. Your workflow is yours alone.",
  },
];

export default function HomePage() {
  const [hovered, setHovered] = useState(null);

  return (
    <>
      <Navbar activePath="/" />
      <main className="lp-main">

        {/* ── HERO ── */}
        <section className="lp-hero">
          <div className="lp-hero-glow lp-hero-glow-a" aria-hidden="true" />
          <div className="lp-hero-glow lp-hero-glow-b" aria-hidden="true" />
          <div className="lp-hero-grid-pattern" aria-hidden="true" />

          <div className="lp-hero-inner">
            <div className="lp-badge">
              <span className="lp-badge-dot" />
              8 free tools · No sign-up · Runs 100% in your browser
            </div>

            <h1 className="lp-title">
              Every PDF tool you need,
              <br />
              <span className="lp-title-accent">in one place.</span>
            </h1>

            <p className="lp-subtitle">
              Merge, split, compress, rotate, convert, watermark — fast, private and completely free.
              Your files are processed locally and never leave your device.
            </p>

            <div className="lp-hero-cta">
              <a href="#lp-tools" className="lp-btn-primary">
                Explore tools
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M5 12l7 7 7-7"/>
                </svg>
              </a>
              <a href="https://github.com/tanishk0/pdf-toolkit" target="_blank" rel="noopener noreferrer" className="lp-btn-ghost">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
                View on GitHub
              </a>
            </div>

            <div className="lp-hero-stats">
              <div className="lp-stat"><strong>8</strong><span>Tools</span></div>
              <div className="lp-stat-divider" aria-hidden="true" />
              <div className="lp-stat"><strong>$0</strong><span>Cost, forever</span></div>
              <div className="lp-stat-divider" aria-hidden="true" />
              <div className="lp-stat"><strong>0</strong><span>Files uploaded</span></div>
              <div className="lp-stat-divider" aria-hidden="true" />
              <div className="lp-stat"><strong>∞</strong><span>Pages processed</span></div>
            </div>
          </div>
        </section>

        {/* ── PRIVACY BANNER (Moved up for emphasis) ── */}
        <section className="lp-section lp-privacy-section">
          <div className="lp-container">
            <div className="lp-privacy-header">
              <span className="lp-eyebrow">Privacy First</span>
              <h2 className="lp-section-title">Your documents stay yours. Period.</h2>
              <p className="lp-section-sub">Most PDF sites upload your files to their servers. Not here — everything runs directly in your browser using WebAssembly, so sensitive documents never leave your computer.</p>
            </div>
            <div className="lp-privacy-grid">
              {privacyFeatures.map((p, i) => (
                <div key={p.title} className="lp-privacy-card" style={{ "--card-accent": ["#ef4444", "#7c3aed", "#059669"][i] }}>
                  <div className="lp-privacy-card-icon" style={{ "--card-accent": ["#ef4444", "#7c3aed", "#059669"][i] }}>
                    {p.icon}
                  </div>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── TOOL CARDS ── */}
        <section id="lp-tools" className="lp-section">
          <div className="lp-container">
            <div className="lp-section-head">
              <span className="lp-eyebrow">Tools</span>
              <h2 className="lp-section-title">Pick your tool</h2>
              <p className="lp-section-sub">Eight focused tools that each do one thing well. No bloat, no upsells.</p>
            </div>

            <div className="lp-grid">
              {features.map((f, i) => (
                <Link
                  key={f.href}
                  href={f.href}
                  className="lp-card"
                  style={{ "--card-accent": f.accent, "--card-tint": f.tint }}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <div className="lp-card-top">
                    <div className="lp-card-icon">{f.icon}</div>
                    <span className="lp-card-arrow" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M7 17L17 7M9 7h8v8"/>
                      </svg>
                    </span>
                  </div>
                  <h3 className="lp-card-title">{f.title}</h3>
                  <p className="lp-card-desc">{f.desc}</p>
                  <ul className="lp-card-details">
                    {f.details.map((d, idx) => (
                      <li key={idx}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                        {d}
                      </li>
                    ))}
                  </ul>
                  <span className="lp-card-cta">Open tool →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── HOW IT WORKS ── */}
        <section className="lp-section lp-section-alt">
          <div className="lp-container">
            <div className="lp-section-head">
              <span className="lp-eyebrow">How it works</span>
              <h2 className="lp-section-title">Three steps. That&apos;s it.</h2>
            </div>

            <div className="lp-steps">
              {steps.map((s, i) => (
                <div key={s.title} className="lp-step">
                  <div className="lp-step-icon">
                    {s.icon}
                    <span className="lp-step-num">{i + 1}</span>
                  </div>
                  <h3 className="lp-step-title">{s.title}</h3>
                  <p className="lp-step-desc">{s.desc}</p>
                  {i < steps.length - 1 && <div className="lp-step-connector" aria-hidden="true">····</div>}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── GUARANTEES ── */}
        <section className="lp-section lp-section-tight">
          <div className="lp-container">
            <div className="lp-guarantees">
              {guarantees.map((g) => (
                <div key={g.title} className="lp-guarantee">
                  <h3>{g.title}</h3>
                  <p>{g.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FINAL CTA ── */}
        <section className="lp-section">
          <div className="lp-container">
            <div className="lp-final-cta">
              <h2>Ready to fix that PDF?</h2>
              <p>Pick a tool above and get it done in seconds.</p>
              <a href="#lp-tools" className="lp-btn-primary">
                Get started — it&apos;s free
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6"/>
                </svg>
              </a>
            </div>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer className="lp-footer">
          <div className="lp-container lp-footer-inner">
            <div className="lp-footer-brand">
              <div className="lp-footer-logo">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
              </div>
              <span>PDF Toolkit</span>
            </div>
            <div className="lp-footer-links">
              {features.map(f => (
                <Link key={f.href} href={f.href}>{f.title}</Link>
              ))}
            </div>
            <div className="lp-footer-meta">
              <span>Built by <strong>Tanishq Aggarwal</strong></span>
              <a href="mailto:tanishkaggarwal245@gmail.com">tanishkaggarwal245@gmail.com</a>
            </div>
          </div>
        </footer>
      </main>

      <style jsx global>{`
        /* ══════════════ LANDING PAGE ══════════════ */
        .lp-main {
          background: #fafafa;
          min-height: 100vh;
          padding-top: 64px;
          color: #111827;
        }
        .lp-container {
          max-width: 1120px;
          margin: 0 auto;
          padding: 0 24px;
        }

        /* ── HERO ── */
        .lp-hero {
          position: relative;
          overflow: hidden;
          padding: 110px 24px 90px;
          text-align: center;
          background:
            radial-gradient(ellipse 80% 60% at 50% -10%, rgba(239, 68, 68, 0.09), transparent 60%),
            linear-gradient(180deg, #ffffff 0%, #fafafa 100%);
        }
        .lp-hero-glow {
          position: absolute;
          border-radius: 50%;
          filter: blur(90px);
          pointer-events: none;
        }
        .lp-hero-glow-a {
          width: 420px; height: 420px;
          left: -140px; top: -80px;
          background: rgba(239, 68, 68, 0.10);
        }
        .lp-hero-glow-b {
          width: 380px; height: 380px;
          right: -120px; top: 40px;
          background: rgba(59, 130, 246, 0.08);
        }
        .lp-hero-grid_pattern {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(17, 24, 39, 0.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(17, 24, 39, 0.035) 1px, transparent 1px);
          background-size: 44px 44px;
          mask-image: radial-gradient(ellipse 70% 60% at 50% 40%, black 30%, transparent 75%);
          -webkit-mask-image: radial-gradient(ellipse 70% 60% at 50% 40%, black 30%, transparent 75%);
          pointer-events: none;
        }
        .lp-hero-inner {
          position: relative;
          z-index: 2;
          max-width: 820px;
          margin: 0 auto;
        }
        .lp-badge {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 100px;
          padding: 8px 18px;
          font-size: 13.5px;
          font-weight: 600;
          color: #374151;
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
          margin-bottom: 32px;
        }
        .lp-badge-dot {
          width: 8px; height: 8px;
          border-radius: 50%;
          background: #22c55e;
          box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.18);
          flex-shrink: 0;
        }
        .lp-title {
          font-size: clamp(42px, 6vw, 72px);
          font-weight: 900;
          letter-spacing: -2.5px;
          line-height: 1.05;
          color: #0b0f19;
          margin-bottom: 24px;
        }
        .lp-title-accent {
          background: linear-gradient(92deg, #ef4444 0%, #f97316 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .lp-subtitle {
          font-size: clamp(16px, 1.6vw, 19px);
          color: #4b5563;
          line-height: 1.65;
          max-width: 620px;
          margin: 0 auto 40px;
          font-weight: 500;
        }
        .lp-hero-cta {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          flex-wrap: wrap;
          margin-bottom: 56px;
        }
        .lp-btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: linear-gradient(92deg, #ef4444, #f43f5e);
          color: white;
          padding: 15px 30px;
          border-radius: 12px;
          font-size: 15.5px;
          font-weight: 700;
          text-decoration: none;
          box-shadow: 0 8px 24px rgba(239, 68, 68, 0.30), inset 0 1px 0 rgba(255,255,255,0.25);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }
        .lp-btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 32px rgba(239, 68, 68, 0.38), inset 0 1px 0 rgba(255,255,255,0.25);
        }
        .lp-btn-ghost {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          background: white;
          color: #111827;
          border: 1px solid #e5e7eb;
          padding: 15px 26px;
          border-radius: 12px;
          font-size: 15.5px;
          font-weight: 700;
          text-decoration: none;
          transition: border-color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
        }
        .lp-btn-ghost:hover {
          border-color: #d1d5db;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.06);
        }
        .lp-hero-stats {
          display: inline-flex;
          align-items: center;
          gap: 28px;
          background: white;
          border: 1px solid #eceef1;
          border-radius: 16px;
          padding: 18px 32px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
          flex-wrap: wrap;
          justify-content: center;
        }
        .lp-stat { display: flex; flex-direction: column; align-items: center; gap: 2px; }
        .lp-stat strong { font-size: 22px; font-weight: 800; color: #111827; letter-spacing: -0.5px; }
        .lp-stat span { font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.4px; }
        .lp-stat-divider { width: 1px; height: 32px; background: #eceef1; }

        /* ── PRIVACY SECTION ── */
        .lp-privacy-section {
          padding: 84px 0;
          background: white;
          border-top: 1px solid #f0f1f3;
          border-bottom: 1px solid #f0f1f3;
        }
        .lp-privacy-header {
          text-align: center;
          margin-bottom: 52px;
        }
        .lp-privacy-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }
        .lp-privacy-card {
          background: white;
          border: 1px solid #eceef1;
          border-radius: 16px;
          padding: 32px 24px;
          text-align: center;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.02);
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .lp-privacy-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.06);
          border-color: color-mix(in srgb, var(--card-accent) 35%, #e5e7eb);
        }
        .lp-privacy-card-icon {
          width: 56px; height: 56px;
          border-radius: 14px;
          margin: 0 auto 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: color-mix(in srgb, var(--card-accent) 12%, transparent);
          color: var(--card-accent);
          transition: transform 0.2s ease;
        }
        .lp-privacy-card:hover .lp-privacy-card-icon {
          transform: scale(1.1);
        }
        .lp-privacy-card h3 {
          font-size: 16.5px;
          font-weight: 750;
          color: #111827;
          margin-bottom: 8px;
        }
        .lp-privacy-card p {
          font-size: 14px;
          color: #6b7280;
          line-height: 1.6;
        }

        /* ── SECTIONS ── */
        .lp-section { padding: 84px 0; }
        .lp-section-tight { padding: 0 0 84px; }
        .lp-section-alt { background: white; border-top: 1px solid #f0f1f3; border-bottom: 1px solid #f0f1f3; }
        .lp-section-head { text-align: center; margin-bottom: 52px; }
        .lp-eyebrow {
          display: inline-block;
          font-size: 12.5px;
          font-weight: 800;
          letter-spacing: 1.4px;
          text-transform: uppercase;
          color: #ef4444;
          margin-bottom: 12px;
        }
        .lp-section-title {
          font-size: clamp(28px, 3.4vw, 40px);
          font-weight: 800;
          letter-spacing: -1px;
          color: #0b0f19;
          margin-bottom: 12px;
        }
        .lp-section-sub { font-size: 16px; color: #6b7280; max-width: 480px; margin: 0 auto; }

        /* ── TOOL CARDS ── */
        .lp-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }
        .lp-card {
          position: relative;
          background: white;
          border: 1px solid #eceef1;
          border-radius: 18px;
          padding: 26px 24px;
          text-decoration: none;
          display: flex;
          flex-direction: column;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.025);
          transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
          overflow: hidden;
        }
        .lp-card::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(160deg, var(--card-tint) 0%, transparent 55%);
          opacity: 0;
          transition: opacity 0.25s ease;
          pointer-events: none;
        }
        .lp-card:hover {
          transform: translateY(-5px);
          border-color: color-mix(in srgb, var(--card-accent) 35%, #e5e7eb);
          box-shadow: 0 16px 36px rgba(17, 24, 39, 0.09);
        }
        .lp-card:hover::before { opacity: 1; }
        .lp-card-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 18px;
          position: relative;
        }
        .lp-card-icon {
          width: 52px; height: 52px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--card-tint);
          color: var(--card-accent);
          transition: transform 0.25s ease;
        }
        .lp-card:hover .lp-card-icon { transform: scale(1.08) rotate(-4deg); }
        .lp-card-arrow {
          color: #d1d5db;
          transition: color 0.2s ease, transform 0.2s ease;
        }
        .lp-card:hover .lp-card-arrow {
          color: var(--card-accent);
          transform: translate(2px, -2px);
        }
        .lp-card-title {
          font-size: 16.5px;
          font-weight: 750;
          color: #111827;
          margin-bottom: 6px;
          position: relative;
        }
        .lp-card-desc {
          font-size: 13.5px;
          color: #6b7280;
          line-height: 1.55;
          flex: 1;
          position: relative;
        }
        .lp-card-details {
          list-style: none;
          padding: 0;
          margin: 0 0 18px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .lp-card-details li {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #4b5563;
          line-height: 1.5;
        }
        .lp-card-details svg {
          flex-shrink: 0;
          color: var(--card-accent);
        }
        .lp-card-cta {
          margin-top: auto;
          font-size: 13.5px;
          font-weight: 700;
          color: var(--card-accent);
          opacity: 0;
          transform: translateY(4px);
          transition: opacity 0.22s ease, transform 0.22s ease;
          position: relative;
        }
        .lp-card:hover .lp-card-cta { opacity: 1; transform: translateY(0); }

        /* ── STEPS ── */
        .lp-steps {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        .lp-step {
          position: relative;
          text-align: center;
          padding: 36px 28px;
          background: #fafafa;
          border: 1px solid #f0f1f3;
          border-radius: 18px;
        }
        .lp-step-icon {
          position: relative;
          width: 56px; height: 56px;
          margin: 0 auto 20px;
          border-radius: 16px;
          background: white;
          border: 1px solid #eceef1;
          color: #ef4444;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05);
        }
        .lp-step-num {
          position: absolute;
          top: -7px; right: -7px;
          width: 22px; height: 22px;
          border-radius: 50%;
          background: linear-gradient(92deg, #ef4444, #f43f5e);
          color: white;
          font-size: 11.5px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .lp-step-title { font-size: 17px; font-weight: 750; color: #111827; margin-bottom: 8px; }
        .lp-step-desc { font-size: 14px; color: #6b7280; line-height: 1.6; }
        .lp-step-connector {
          position: absolute;
          top: 62px; right: -30px;
          color: #d1d5db;
          font-weight: 800;
          letter-spacing: 2px;
          z-index: 2;
        }

        /* ── GUARANTEES ── */
        .lp-guarantees {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }
        .lp-guarantee {
          background: white;
          border: 1px solid #eceef1;
          border-radius: 16px;
          padding: 28px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.02);
        }
        .lp-guarantee h3 { font-size: 16px; font-weight: 750; color: #111827; margin-bottom: 8px; }
        .lp-guarantee p { font-size: 14px; color: #6b7280; line-height: 1.6; }

        /* ── FINAL CTA ── */
        .lp-final-cta {
          text-align: center;
          background: white;
          border: 1px solid #eceef1;
          border-radius: 24px;
          padding: 72px 32px;
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.03);
        }
        .lp-final-cta h2 {
          font-size: clamp(26px, 3.4vw, 38px);
          font-weight: 800;
          letter-spacing: -1px;
          color: #0b0f19;
          margin-bottom: 10px;
        }
        .lp-final-cta p { font-size: 16px; color: #6b7280; margin-bottom: 32px; }

        /* ── FOOTER ── */
        .lp-footer {
          background: white;
          border-top: 1px solid #eceef1;
          padding: 48px 0 40px;
        }
        .lp-footer-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 32px;
          flex-wrap: wrap;
        }
        .lp-footer-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 800;
          font-size: 16px;
          color: #111827;
        }
        .lp-footer-logo {
          width: 32px; height: 32px;
          border-radius: 8px;
          background: #ef4444;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .lp-footer-links {
          display: flex;
          gap: 20px;
          flex-wrap: wrap;
        }
        .lp-footer-links a {
          font-size: 13.5px;
          font-weight: 600;
          color: #6b7280;
          text-decoration: none;
          transition: color 0.15s ease;
        }
        .lp-footer-links a:hover { color: #111827; }
        .lp-footer-meta {
          display: flex;
          flex-direction: column;
          gap: 4px;
          font-size: 13px;
          color: #6b7280;
          text-align: right;
        }
        .lp-footer-meta strong { color: #111827; }
        .lp-footer-meta a { color: #ef4444; text-decoration: none; }

        /* ── RESPONSIVE ── */
        @media (max-width: 1024px) {
          .lp-grid { grid-template-columns: repeat(2, 1fr); }
          .lp-steps { grid-template-columns: 1fr; }
          .lp-step-connector { display: none; }
          .lp-guarantees { grid-template-columns: 1fr; }
          .lp-privacy-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .lp-grid { grid-template-columns: 1fr; }
          .lp-hero { padding: 72px 20px 64px; }
          .lp-hero-stats { gap: 18px; padding: 16px 20px; }
          .lp-stat-divider { display: none; }
          .lp-section { padding: 60px 0; }
          .lp-footer-inner { flex-direction: column; align-items: flex-start; }
          .lp-footer-meta { text-align: left; }
        }
      `}</style>
      </>
  );
}
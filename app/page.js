"use client";
import Link from "next/link";
import Navbar from "./components/Navbar";

const features = [
  {
    href: "/merge",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="3" width="12" height="14" rx="2" fill="#bfdbfe"/>
        <path d="M7 7H11" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
        <path d="M7 11H11" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
        <rect x="9" y="9" width="12" height="14" rx="2" fill="#dbeafe"/>
        <circle cx="15" cy="16" r="4" fill="#0055ff"/>
        <path d="M15 14v4M13 16h4" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    iconBg: "#eff6ff",
    title: "Merge PDF",
    desc: "Combine multiple PDF files into a single PDF.",
    btnText: "Select Files",
    btnColor: "#0055ff",
  },
  {
    href: "/img-to-pdf",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="4" width="18" height="16" rx="2" fill="#00a650"/>
        <circle cx="8" cy="9" r="2" fill="white"/>
        <path d="M3 16l5-5 4 4 3-3 6 6v2H3v-4z" fill="white"/>
      </svg>
    ),
    iconBg: "#e6f6ec",
    title: "IMG to PDF",
    desc: "Convert images (JPG, PNG, WebP) to PDF in seconds.",
    btnText: "Select Images",
    btnColor: "#00a650",
  },
  {
    href: "/split",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="3" width="7" height="18" rx="2" fill="#d8b4fe"/>
        <rect x="13" y="3" width="7" height="18" rx="2" fill="#d8b4fe"/>
        <path d="M6 7h3M6 11h3M15 7h3M15 11h3" stroke="#9333ea" strokeWidth="2" strokeLinecap="round"/>
        <path d="M12 2v20" stroke="#c084fc" strokeWidth="1.5" strokeDasharray="4 4"/>
      </svg>
    ),
    iconBg: "#f3e8ff",
    title: "Split PDF",
    desc: "Split PDF into multiple files or extract pages.",
    btnText: "Select File",
    btnColor: "#7c3aed",
  },
  {
    href: "/pdf-to-image",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="3" width="12" height="16" rx="2" fill="#fed7aa"/>
        <path d="M6 7h6M6 11h6" stroke="#ea580c" strokeWidth="2" strokeLinecap="round"/>
        <path d="M6 15l2-2 2 2 2-2 2 2" stroke="#ea580c" strokeWidth="1.5"/>
        <path d="M16 12h5m-2-2l2 2-2 2" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="20" cy="18" r="4" fill="#ea580c"/>
        <path d="M19 18l1.5-1.5M19 18l1.5 1.5M19 18h-2" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    iconBg: "#ffedd5",
    title: "PDF to Image",
    desc: "Convert PDF pages to JPG, PNG or WebP images.",
    btnText: "Select File",
    btnColor: "#ea580c",
  },
];

const trustBadges = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        <path d="M9 12l2 2 4-4"/>
      </svg>
    ),
    title: "100% Secure",
    desc: "Your files are safe with us.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
      </svg>
    ),
    title: "Fast Processing",
    desc: "Get things done in seconds.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
        <path d="M8 21h8M12 17v4"/>
        <rect x="16" y="15" width="6" height="8" rx="1"/>
      </svg>
    ),
    title: "Works Anywhere",
    desc: "On any device, any browser.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
        <path d="M7 11V7a5 5 0 0110 0v4"/>
      </svg>
    ),
    title: "Privacy First",
    desc: "We respect your privacy.",
  },
];

export default function HomePage() {
  return (
    <>
      <Navbar activePath="/" />
      <main className="hp-main">
        
        {/* Background Decorative Elements */}
        <svg className="hp-bg-shape" style={{ left: "10%", top: "10%", transform: "rotate(-15deg)" }} width="120" height="150" viewBox="0 0 24 30" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="2" y="2" width="20" height="26" rx="2" fill="#ffcccb"/>
          <rect x="6" y="6" width="12" height="4" rx="1" fill="#ff9999"/>
          <rect x="6" y="12" width="12" height="2" rx="1" fill="#ff9999"/>
          <rect x="6" y="16" width="8" height="2" rx="1" fill="#ff9999"/>
        </svg>
        <svg className="hp-bg-shape" style={{ right: "15%", top: "15%", transform: "rotate(10deg)" }} width="140" height="140" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="#ff9999"/>
          <path d="M14 8c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-4 4c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" fill="#ffcccb"/>
        </svg>

        <div className="hp-container">
          {/* Hero Section */}
          <section className="hp-hero">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 12, background: "white", padding: "6px 16px", borderRadius: 100, border: "1px solid #e5e7eb", marginBottom: 32, fontSize: 13, color: "#4b5563", fontWeight: 500, boxShadow: "0 2px 8px rgba(0,0,0,0.02)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                 <span style={{ color: "#9ca3af" }}>Creator:</span>
                 <span style={{ color: "#111827", fontWeight: 600 }}>Tanishq Aggarwal</span>
              </div>
              <div style={{ width: 4, height: 4, borderRadius: "50%", background: "#d1d5db" }} />
              <a href="mailto:tanishkaggarwal245@gmail.com" style={{ display: "flex", alignItems: "center", gap: 6, color: "#ef4444", textDecoration: "none", transition: "opacity 0.2s" }} onMouseOver={(e) => e.target.style.opacity = "0.8"} onMouseOut={(e) => e.target.style.opacity = "1"}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                tanishkaggarwal245@gmail.com
              </a>
            </div>
            
            <h1 className="hp-title">
              <span className="hp-title-red">PDF</span> tools that just work
            </h1>
            <p className="hp-subtitle">
              Merge PDFs, split pages, convert images to PDF — fast, private, and completely free. No accounts, no watermarks, no nonsense.
            </p>
          </section>

          {/* Feature Cards Grid */}
          <section className="hp-grid">
            {features.map((f) => (
              <Link key={f.href} href={f.href} className="hp-card">
                <div 
                  className="hp-card-icon"
                  style={{ backgroundColor: f.iconBg }}
                >
                  {f.icon}
                </div>
                <h2 className="hp-card-title">{f.title}</h2>
                <p className="hp-card-desc">
                  {f.desc}
                </p>
                <button 
                  className="hp-card-btn"
                  style={{ backgroundColor: f.btnColor }}
                >
                  {f.btnText} <span>→</span>
                </button>
              </Link>
            ))}
          </section>

          {/* Trust Badges */}
          <section className="hp-badges-wrapper">
            <div className="hp-badges">
              {trustBadges.map((badge, idx) => (
                <div key={idx} className="hp-badge">
                  <div className="hp-badge-icon">
                    {badge.icon}
                  </div>
                  <div className="hp-badge-text">
                    <h3>{badge.title}</h3>
                    <p>{badge.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

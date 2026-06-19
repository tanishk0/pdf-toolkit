"use client";
import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="page-wrapper">
      <div className="container" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 24px", textAlign: "center", minHeight: "calc(100vh - 72px)" }}>
        
        <h1 style={{ fontSize: 32, fontWeight: 400, color: "#111827", marginBottom: 16 }}>About</h1>
        
        <p style={{ fontSize: 18, color: "#4b5563", maxWidth: 600, lineHeight: 1.6, marginBottom: 64, fontWeight: 400 }}>
          PDF Toolkit is a fast, privacy-first web application designed to merge, split, and convert your PDF files securely directly in your browser.
        </p>
        
        <div style={{ display: "flex", flexDirection: "column", gap: 40, alignItems: "center" }}>
          
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <div style={{ fontSize: 14, color: "#9ca3af", letterSpacing: "1px", textTransform: "uppercase" }}>Name</div>
            <div style={{ fontSize: 20, color: "#111827", fontWeight: 400 }}>Tanishq Aggarwal</div>
          </div>
          
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <div style={{ fontSize: 14, color: "#9ca3af", letterSpacing: "1px", textTransform: "uppercase" }}>Email</div>
            <a href="mailto:tanishkaggarwal245@gmail.com" style={{ fontSize: 20, color: "#4b5563", textDecoration: "none", fontWeight: 400, transition: "color 0.2s" }} onMouseOver={(e) => e.target.style.color = "#111827"} onMouseOut={(e) => e.target.style.color = "#4b5563"}>
              tanishkaggarwal245@gmail.com
            </a>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <div style={{ fontSize: 14, color: "#9ca3af", letterSpacing: "1px", textTransform: "uppercase" }}>Repository</div>
            <a href="https://github.com/tanishk0/pdf-toolkit" target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 20, color: "#4b5563", textDecoration: "none", fontWeight: 400, transition: "color 0.2s" }} onMouseOver={(e) => e.target.style.color = "#111827"} onMouseOut={(e) => e.target.style.color = "#4b5563"}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
              github.com/tanishk0/pdf-toolkit
            </a>
          </div>

        </div>
        
        <div style={{ marginTop: 80 }}>
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#9ca3af", textDecoration: "none", fontSize: 14, fontWeight: 400, transition: "color 0.2s" }} onMouseOver={(e) => e.target.style.color = "#111827"} onMouseOut={(e) => e.target.style.color = "#9ca3af"}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

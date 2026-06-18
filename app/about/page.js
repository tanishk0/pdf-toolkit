"use client";
import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="page-wrapper">
      <div className="container" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 24px", textAlign: "center", minHeight: "calc(100vh - 72px)" }}>
        
        <h1 style={{ fontSize: 32, fontWeight: 400, color: "#111827", marginBottom: 64 }}>About</h1>
        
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

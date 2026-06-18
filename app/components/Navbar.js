"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";

export default function Navbar() {
  const activePath = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const tools = [
    { href: "/merge",      label: "Merge PDFs" },
    { href: "/img-to-pdf", label: "IMG to PDF" },
    { href: "/split",      label: "Split PDF" },
    { href: "/pdf-to-image", label: "PDF to Image" },
  ];

  const isToolActive = tools.some(t => activePath === t.href);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="navbar" style={{ position: "sticky", top: 0, zIndex: 50, background: "white", borderBottom: "1px solid #e5e7eb" }}>
      <div className="navbar-inner" style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", height: 64 }}>
        
        {/* Left: Logo */}
        <div style={{ flex: 1, display: "flex", justifyContent: "flex-start" }}>
          <Link href="/" className="navbar-logo" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
            <div className="navbar-logo-icon" style={{ background: "#ef4444", color: "white", padding: 6, borderRadius: 8, display: "flex" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
            </div>
            <span className="navbar-logo-text" style={{ fontSize: 20, fontWeight: 700, color: "#111827", letterSpacing: "-0.5px" }}>PDF Toolkit</span>
          </Link>
        </div>

        {/* Center: Nav Links */}
        <div className="navbar-nav navbar-center-links" style={{ display: "flex", gap: 32, alignItems: "center", justifyContent: "center" }}>
          <Link href="/" style={{ textDecoration: "none", fontSize: 15, fontWeight: 600, color: activePath === "/" ? "#ef4444" : "#4b5563", borderBottom: activePath === "/" ? "2px solid #ef4444" : "2px solid transparent", padding: "20px 0" }}>
            Home
          </Link>

          <div className="navbar-dropdown-container" ref={dropdownRef} style={{ position: "relative" }}>
            <button 
              onClick={() => setDropdownOpen(!dropdownOpen)}
              style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 15, fontWeight: 600, color: isToolActive ? "#ef4444" : "#4b5563", borderBottom: isToolActive ? "2px solid #ef4444" : "2px solid transparent", padding: "20px 0", transition: "color 0.2s" }}
            >
              Tools
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: dropdownOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>

            {dropdownOpen && (
              <div style={{ position: "absolute", top: "100%", left: "50%", transform: "translateX(-50%)", background: "white", border: "1px solid #e5e7eb", borderRadius: 8, padding: 8, minWidth: 180, boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)", zIndex: 100 }}>
                {tools.map(t => (
                  <Link 
                    key={t.href} 
                    href={t.href}
                    onClick={() => setDropdownOpen(false)}
                    style={{ display: "block", padding: "10px 16px", textDecoration: "none", fontSize: 14, fontWeight: 500, color: activePath === t.href ? "#ef4444" : "#4b5563", background: activePath === t.href ? "#fef2f2" : "transparent", borderRadius: 6, marginBottom: 4 }}
                    onMouseOver={(e) => { if (activePath !== t.href) { e.target.style.background = "#f3f4f6"; e.target.style.color = "#111827"; } }}
                    onMouseOut={(e) => { if (activePath !== t.href) { e.target.style.background = "transparent"; e.target.style.color = "#4b5563"; } }}
                  >
                    {t.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/about" style={{ textDecoration: "none", fontSize: 15, fontWeight: 600, color: activePath === "/about" ? "#ef4444" : "#4b5563", borderBottom: activePath === "/about" ? "2px solid #ef4444" : "2px solid transparent", padding: "20px 0" }}>
            About
          </Link>
        </div>

        {/* Right: Call to Action */}
        <div className="navbar-right-cta" style={{ flex: 1, display: "flex", justifyContent: "flex-end" }}>
          <a 
            href="https://digitalheroesco.com/" 
            target="_blank" 
            rel="noopener noreferrer" 
            style={{ background: "#ef4444", color: "white", padding: "6px 14px", borderRadius: "6px", textDecoration: "none", fontSize: 14, fontWeight: 400, border: "1px solid #dc2626", transition: "background 0.2s", display: "flex", alignItems: "center", gap: 6 }}
            onMouseOver={(e) => e.target.style.background = "#dc2626"}
            onMouseOut={(e) => e.target.style.background = "#ef4444"}
          >
            Built for Digital Heroes
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>
          </a>
        </div>
      </div>
    </nav>
  );
}

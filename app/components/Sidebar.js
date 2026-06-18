"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname() || "";

  return (
    <aside className="tool-sidebar">
      <Link href="/merge" className={`sidebar-link ${pathname === "/merge" ? "active" : ""}`}>
        <div className="sidebar-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="12" y1="18" x2="12" y2="12"></line>
            <line x1="9" y1="15" x2="15" y2="15"></line>
          </svg>
        </div>
        Merge PDF
      </Link>
      
      <Link href="/img-to-pdf" className={`sidebar-link ${pathname === "/img-to-pdf" ? "active" : ""}`}>
        <div className="sidebar-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={pathname === "/img-to-pdf" ? "currentColor" : "#00a650"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <circle cx="8.5" cy="8.5" r="1.5"></circle>
            <polyline points="21 15 16 10 5 21"></polyline>
          </svg>
        </div>
        IMG to PDF
      </Link>
      
      <Link href="/split" className={`sidebar-link ${pathname === "/split" ? "active" : ""}`}>
        <div className="sidebar-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={pathname === "/split" ? "currentColor" : "#9333ea"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="12" y1="2" x2="12" y2="22" strokeDasharray="4 4"></line>
          </svg>
        </div>
        Split PDF
      </Link>
      
      <Link href="/pdf-to-image" className={`sidebar-link ${pathname === "/pdf-to-image" ? "active" : ""}`}>
        <div className="sidebar-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={pathname === "/pdf-to-image" ? "currentColor" : "#ea580c"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <circle cx="12" cy="14" r="3"></circle>
          </svg>
        </div>
        PDF to Image
      </Link>
    </aside>
  );
}

"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";

/* ── HELPERS ── */
function formatBytes(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function Toast({ toasts }) {
  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span>{t.icon}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

function PageRotateCard({ pageNum, rotation, onRotate, onApplyAll, disabled }) {
  const rot = rotation || 0;
  return (
    <div style={{ 
      border: "1px solid #e5e7eb", 
      borderRadius: 12, 
      padding: 16, 
      background: "white",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 12,
      minWidth: 140,
      maxWidth: 180,
      flex: 1,
    }}>
      <div style={{ 
        aspectRatio: "3/4", 
        width: "100%",
        background: "#f3f4f6", 
        borderRadius: 8,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        position: "relative",
        transform: `rotate(${rot}deg)`
      }}>
        <div style={{ 
          display: "flex", 
          flexDirection: "column", 
          alignItems: "center", 
          justifyContent: "center",
          color: "#6b7280"
        }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <line x1="7" y1="9" x2="17" y2="9" />
            <line x1="7" y1="13" x2="17" y2="13" />
            <line x1="7" y1="17" x2="12" y2="17" />
          </svg>
          <span style={{ fontSize: 13, marginTop: 8, fontWeight: 600 }}>Page {pageNum}</span>
        </div>
        {rot !== 0 && (
          <div style={{ position: "absolute", top: 8, right: 8, background: "#ef4444", color: "white", padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600 }}>
            {rot}°
          </div>
        )}
      </div>
      
      <div style={{ display: "flex", gap: 8, width: "100%", justifyContent: "center" }}>
        <button
          type="button"
          onClick={() => onRotate(pageNum, -90)}
          disabled={disabled}
          className="merge-btn-outline"
          style={{ padding: "8px 12px", fontSize: 12 }}
          title="Rotate counter-clockwise"
        >
          ↶ -90°
        </button>
        <button
          type="button"
          onClick={() => onRotate(pageNum, 90)}
          disabled={disabled}
          className="merge-btn-outline"
          style={{ padding: "8px 12px", fontSize: 12 }}
          title="Rotate clockwise"
        >
          +90° ↷
        </button>
      </div>
      
      <div style={{ fontSize: 12, color: "#6b7280", textAlign: "center" }}>
        Current: {rot === 0 ? "0°" : `${rot}°`}
      </div>
    </div>
  );
}

function PreviewPanel({ previewUrl, fileName, fileSize, pageCount, onClose, onRotateAgain }) {
  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = previewUrl;
    a.download = fileName;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="preview-overlay" role="dialog">
      <div className="preview-panel">
        <div className="preview-header">
          <div className="preview-header-left">
            <div className="preview-file-icon" style={{ background: "#fef2f2", color: "#ef4444" }}>🔄</div>
            <div>
              <div className="preview-file-name">{fileName}</div>
              <div className="preview-file-meta">{fileSize} · {pageCount} page{pageCount !== 1 ? "s" : ""}</div>
            </div>
          </div>
          <div className="preview-header-actions">
            <button type="button" className="merge-btn-outline" onClick={onRotateAgain}>
              ↩ Rotate Again
            </button>
            <button type="button" className="merge-dz-btn" style={{ background: "#ef4444", color: "white", border: "none", marginBottom: 0 }} onClick={handleDownload}>
              ⬇ Download PDF
            </button>
            <button type="button" className="preview-close-btn" onClick={onClose} style={{ marginLeft: 8 }}>
              ✕
            </button>
          </div>
        </div>
        <div className="preview-body">
          <iframe src={previewUrl} title="Preview" className="preview-iframe" />
        </div>
      </div>
    </div>
  );
}

/* ── MAIN COMPONENT ── */
export default function RotatePage() {
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfViewUrl, setPdfViewUrl] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [rotations, setRotations] = useState({}); // { pageIndex: degrees }
  const [rotating, setRotating] = useState(false);
  const [preview, setPreview] = useState(null);
  const [toasts, setToasts] = useState([]);

  const fileInputRef = useRef(null);
  const toastIdRef = useRef(0);

  const addToast = useCallback((message, type = "info", icon = "ℹ️") => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, message, type, icon }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  useEffect(() => {
    return () => { if (pdfViewUrl) URL.revokeObjectURL(pdfViewUrl); };
  }, [pdfViewUrl]);

  const loadPdfInfo = useCallback(async (file) => {
    setLoadingInfo(true);
    const viewUrl = URL.createObjectURL(file);
    setPdfViewUrl(viewUrl);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/split/info", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not read PDF");
      
      const count = data.pageCount;
      setPageCount(count);
      // Initialize rotations
      setRotations(Object.fromEntries(Array.from({ length: count }, (_, i) => [i, 0])));
      addToast(`Loaded ${count} page${count !== 1 ? "s" : ""}`, "info", "📄");
    } catch (err) {
      addToast(err.message, "error", "❌");
      setPdfFile(null);
      URL.revokeObjectURL(viewUrl);
      setPdfViewUrl(null);
    } finally {
      setLoadingInfo(false);
    }
  }, [addToast]);

  const handleFile = useCallback((file) => {
    if (!file || (file.type !== "application/pdf" && !file.name.endsWith(".pdf"))) {
      addToast("Please upload a PDF file", "error", "❌");
      return;
    }
    setPdfFile(file);
    loadPdfInfo(file);
  }, [addToast, loadPdfInfo]);

  const clearFile = () => {
    if (pdfViewUrl) URL.revokeObjectURL(pdfViewUrl);
    setPdfFile(null);
    setPdfViewUrl(null);
    setPageCount(0);
    setRotations({});
  };

  const onDrop = (e) => { e.preventDefault(); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); };
  const onDragOver = (e) => { e.preventDefault(); };
  const onDragLeave = (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDraggingOver(false); };

  const rotatePage = (pageIndex, degrees) => {
    setRotations(prev => ({
      ...prev,
      [pageIndex]: (prev[pageIndex] + degrees + 360) % 360,
    }));
  };

  const rotateAll = (degrees) => {
    setRotations(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(k => {
        next[k] = (next[k] + degrees + 360) % 360;
      });
      return next;
    });
  };

  const resetAll = () => {
    setRotations(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(k => next[k] = 0);
      return next;
    });
  };

  const handleRotate = async () => {
    if (!pdfFile) return;
    
    // Check if any rotation is non-zero
    const hasRotation = Object.values(rotations).some(r => r !== 0);
    if (!hasRotation) {
      addToast("No rotation changes to apply", "info", "ℹ️");
      return;
    }
    
    setRotating(true);
    try {
      const formData = new FormData();
      formData.append("file", pdfFile);
      formData.append("rotations", JSON.stringify(rotations));
      
      const res = await fetch("/api/rotate", { method: "POST", body: formData });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Rotate failed");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setPreview({ url, size: formatBytes(blob.size), pageCount });
      addToast("PDF rotated successfully!", "success", "✅");
    } catch (err) {
      addToast(err.message || "Something went wrong", "error", "❌");
    } finally {
      setRotating(false);
    }
  };

  const closePreview = () => {
    const url = preview?.url;
    setPreview(null);
    if (url) setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  const rotateAgain = () => { closePreview(); clearFile(); };

  const hasChanges = Object.values(rotations).some(r => r !== 0);

  return (
    <>
      <div className="tool-layout">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content */}
        <main className="tool-main">
          <div className="tool-content-max">
            {/* Breadcrumbs */}
            <div className="breadcrumbs">
              <Link href="/" className="breadcrumb-link">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 4 }}>
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
              </Link>
              <span>›</span>
              <span>Tools</span>
              <span>›</span>
              <span style={{ color: "#111827", fontWeight: 600 }}>Rotate PDF</span>
            </div>

            {/* Header */}
            <div className="merge-header">
              <h1 className="merge-title">Rotate PDF Pages</h1>
              <p className="merge-subtitle">Rotate individual pages or all pages at once. Preview changes before saving.</p>
            </div>

            {/* Dropzone / File Card */}
            {!pdfFile ? (
              <div
                className="merge-dropzone"
                onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="merge-dz-icon">
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <path d="M23 4v6h-6"></path>
                    <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"></path>
                  </svg>
                </div>
                <h3 className="merge-dz-title">Drop your PDF here</h3>
                <p className="merge-dz-or">or</p>
                <button className="merge-dz-btn" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                  </svg>
                  Choose PDF
                </button>
                <p className="merge-dz-hint">One PDF at a time • Max file size 100MB</p>
                <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" className="dropzone-input" onChange={(e) => { if (e.target.files[0]) handleFile(e.target.files[0]); e.target.value = ""; }} />
              </div>
            ) : (
              <div style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "white", marginBottom: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div style={{ width: 40, height: 40, background: "#fef2f2", color: "#ef4444", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><path d="M23 4v6h-6"></path><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"></path></svg>
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: "#111827", marginBottom: 2 }}>{pdfFile.name}</div>
                    <div style={{ fontSize: 13, color: "#6b7280" }}>{pageCount > 0 ? `${pageCount} pages • ` : ""}{formatBytes(pdfFile.size)}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <button onClick={clearFile} style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", padding: 8 }} title="Remove file">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                  <button onClick={() => fileInputRef.current?.click()} style={{ border: "1px solid #ef4444", background: "white", color: "#ef4444", padding: "8px 16px", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
                    Replace PDF
                  </button>
                </div>
              </div>
            )}

            {/* Pages Rotation Grid */}
            {pageCount > 0 && (
              <div style={{ border: "1px solid #e5e7eb", borderRadius: 12, background: "white" }}>
                {/* Toolbar */}
                <div style={{ padding: "16px 20px", borderBottom: "1px solid #e5e7eb", display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <button className="merge-btn-outline" onClick={() => rotateAll(90)} disabled={rotating}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 4v6h-6"></path><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"></path></svg>
                      Rotate All +90°
                    </button>
                    <button className="merge-btn-outline" onClick={() => rotateAll(-90)} disabled={rotating}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 4v6h6"></path><path d="M3.51 15a9 9 0 102.12-9.36L1 10"></path></svg>
                      Rotate All -90°
                    </button>
                    <button className="merge-btn-outline" onClick={() => rotateAll(180)} disabled={rotating}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 4v6h-6"></path><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"></path><path d="M1 4v6h6"></path><path d="M3.51 15a9 9 0 102.12-9.36L1 10"></path></svg>
                      Rotate All 180°
                    </button>
                  </div>
                  
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginLeft: "auto" }}>
                    <button className="merge-btn-outline" onClick={resetAll} disabled={rotating || !hasChanges} style={{ color: "#6b7280" }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>
                      Reset All
                    </button>
                  </div>
                </div>

                {/* Pages Grid */}
                <div style={{ padding: "16px 20px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 16, maxHeight: "600px", overflow: "auto" }}>
                  {Array.from({ length: pageCount }, (_, i) => (
                    <PageRotateCard
                      key={i}
                      pageNum={i + 1}
                      rotation={rotations[i] || 0}
                      onRotate={rotatePage}
                      disabled={rotating}
                    />
                  ))}
                </div>

                {/* Bottom Action Bar */}
                <div className="merge-bottom-bar">
                  <div style={{ fontSize: 13, color: "#6b7280" }}>
                    {pageCount} page{pageCount !== 1 ? "s" : ""} • {Object.values(rotations).filter(r => r !== 0).length} modified
                  </div>
                  <button 
                    className="merge-submit-btn"
                    style={{ background: hasChanges ? "#ef4444" : "#9ca3af" }}
                    onClick={handleRotate}
                    disabled={!hasChanges || rotating}
                  >
                    {rotating ? "Rotating…" : "Apply Rotation"}
                    {!rotating && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Tips */}
            {!pdfFile && (
              <div style={{ background: "#f9fafb", borderRadius: 12, padding: "24px", display: "flex", alignItems: "center", gap: 16, marginTop: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "#fef2f2", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    <polyline points="9 12 11 14 15 10"></polyline>
                  </svg>
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: "#111827", marginBottom: 4 }}>Your files are safe with us</div>
                  <div style={{ fontSize: 14, color: "#6b7280" }}>Your files are never stored on our servers. All processing happens in your browser.</div>
                </div>
              </div>
            )}
          </div>

          {preview && (
            <PreviewPanel
              previewUrl={preview.url}
              fileName="rotated.pdf"
              fileSize={preview.size}
              pageCount={preview.pageCount}
              onClose={closePreview}
              onRotateAgain={rotateAgain}
            />
          )}

          <Toast toasts={toasts} />
        </main>
      </div>
    </>
  );
}

/* Sidebar component */
function Sidebar() {
  const pathname = typeof window !== "undefined" ? window.location.pathname : "";
  
  const tools = [
    { href: "/merge", label: "Merge PDF", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg> },
    { href: "/img-to-pdf", label: "IMG to PDF", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg> },
    { href: "/split", label: "Split PDF", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="2" x2="12" y2="22" strokeDasharray="4 4"></line></svg> },
    { href: "/pdf-to-image", label: "PDF to Image", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><circle cx="12" cy="14" r="3"></circle></svg> },
    { href: "/organize", label: "Organize PDF", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline><path d="M18 11v6h-5" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M13 11h5M13 14h5" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/></svg> },
    { href: "/rotate", label: "Rotate PDF", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 4v6h-6"></path><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"></path></svg> },
  ];

  return (
    <aside className="tool-sidebar">
      {tools.map(t => (
        <a key={t.href} href={t.href} className={`sidebar-link ${pathname === t.href ? "active" : ""}`}>
          <div className="sidebar-icon">{t.icon}</div>
          {t.label}
        </a>
      ))}
    </aside>
  );
}
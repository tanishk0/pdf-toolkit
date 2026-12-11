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

function PageThumbnail({ pageNum, rotation, selected, onClick, onRotate, disabled }) {
  const rot = rotation || 0;
  return (
    <button
      type="button"
      className={`page-thumb${selected ? " selected" : ""}`}
      onClick={() => !disabled && onClick(pageNum)}
      onContextMenu={(e) => { e.preventDefault(); if (!disabled) onRotate(pageNum); }}
      disabled={disabled}
      style={{
        border: selected ? "2px solid #ef4444" : "1px solid #e5e7eb",
        borderRadius: 8,
        background: selected ? "#fef2f2" : "white",
        cursor: disabled ? "not-allowed" : "pointer",
        padding: 8,
        transition: "all 0.2s",
        position: "relative",
        minWidth: 100,
        maxWidth: 140,
        flexShrink: 0,
      }}
    >
      <div style={{ 
        aspectRatio: "3/4", 
        background: "#f3f4f6", 
        borderRadius: 4,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        transform: `rotate(${rot}deg)`
      }}>
        <div style={{ 
          display: "flex", 
          flexDirection: "column", 
          alignItems: "center", 
          justifyContent: "center",
          color: "#6b7280"
        }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <line x1="7" y1="9" x2="17" y2="9" />
            <line x1="7" y1="13" x2="17" y2="13" />
            <line x1="7" y1="17" x2="12" y2="17" />
          </svg>
          <span style={{ fontSize: 11, marginTop: 4 }}>Page {pageNum}</span>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6, fontSize: 11 }}>
        <span style={{ color: "#6b7280" }}>{rotation ? `${rotation}°` : "0°"}</span>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onRotate(pageNum); }}
          disabled={disabled}
          style={{
            background: "none",
            border: "none",
            color: "#9ca3af",
            cursor: disabled ? "not-allowed" : "pointer",
            padding: 2,
            fontSize: 12,
            borderRadius: 4,
          }}
          title="Rotate 90° clockwise (right-click)"
        >
          ↻
        </button>
      </div>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onDelete(pageNum); }}
        disabled={disabled}
        style={{
          position: "absolute",
          top: -8,
          right: -8,
          width: 20,
          height: 20,
          borderRadius: "50%",
          background: "#ef4444",
          color: "white",
          border: "2px solid white",
          cursor: disabled ? "not-allowed" : "pointer",
          fontSize: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: selected ? 1 : 0,
          transition: "opacity 0.2s",
        }}
        title="Delete page"
      >
        ✕
      </button>
    </button>
  );
}

function PreviewPanel({ previewUrl, fileName, fileSize, pageCount, onClose, onOrganizeAgain }) {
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
            <div className="preview-file-icon" style={{ background: "#fef2f2", color: "#ef4444" }}>📄</div>
            <div>
              <div className="preview-file-name">{fileName}</div>
              <div className="preview-file-meta">{fileSize} · {pageCount} page{pageCount !== 1 ? "s" : ""}</div>
            </div>
          </div>
          <div className="preview-header-actions">
            <button type="button" className="merge-btn-outline" onClick={onOrganizeAgain}>
              ↩ Organize Again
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
export default function OrganizePage() {
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfViewUrl, setPdfViewUrl] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [pages, setPages] = useState([]); // Array of { index, rotation, selected }
  const [organizing, setOrganizing] = useState(false);
  const [preview, setPreview] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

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
      // Initialize pages array with default rotation 0
      setPages(Array.from({ length: count }, (_, i) => ({
        index: i,
        rotation: 0,
        selected: false,
      })));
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
    setPages([]);
  };

  const onDrop = (e) => { e.preventDefault(); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); };
  const onDragOver = (e) => { e.preventDefault(); };
  const onDragLeave = (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDraggingOver(false); };

  // Page operations
  const rotatePage = (pageNum) => {
    setPages(prev => prev.map(p => 
      p.index === pageNum ? { ...p, rotation: (p.rotation + 90) % 360 } : p
    ));
  };

  const toggleSelect = (pageNum) => {
    setPages(prev => prev.map(p => 
      p.index === pageNum ? { ...p, selected: !p.selected } : p
    ));
  };

  const deletePage = (pageNum) => {
    setPages(prev => prev.filter(p => p.index !== pageNum).map((p, i) => ({ ...p, index: i })));
    addToast("Page deleted", "info", "🗑️");
  };

  const deleteSelected = () => {
    setPages(prev => prev.filter(p => !p.selected).map((p, i) => ({ ...p, index: i })));
    addToast("Selected pages deleted", "info", "🗑️");
  };

  const selectAll = () => {
    setPages(prev => prev.map(p => ({ ...p, selected: true })));
  };

  const selectNone = () => {
    setPages(prev => prev.map(p => ({ ...p, selected: false })));
  };

  const rotateSelected = (degrees) => {
    setPages(prev => prev.map(p => 
      p.selected ? { ...p, rotation: (p.rotation + degrees) % 360 } : p
    ));
  };

  // Drag and drop reordering
  const onDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.target.style.opacity = "0.5";
  };

  const onDragOverItem = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (index !== draggedIndex) setDragOverIndex(index);
  };

  const onDropItem = (e, index) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }
    setPages(prev => {
      const next = [...prev];
      const [moved] = next.splice(draggedIndex, 1);
      next.splice(index, 0, moved);
      return next.map((p, i) => ({ ...p, index: i }));
    });
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const onDragEnd = (e) => {
    e.target.style.opacity = "1";
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleOrganize = async () => {
    if (!pdfFile || pages.length === 0) return;
    setOrganizing(true);
    try {
      const formData = new FormData();
      formData.append("file", pdfFile);
      
      // Build operations array
      const operations = pages.map((p, i) => ({
        type: "add",
        pageIndex: p.index,
        rotation: p.rotation,
      }));
      
      formData.append("operations", JSON.stringify(operations));
      
      const res = await fetch("/api/organize", { method: "POST", body: formData });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Organize failed");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setPreview({ url, size: formatBytes(blob.size), pageCount: pages.length });
      addToast("PDF organized successfully!", "success", "✅");
    } catch (err) {
      addToast(err.message || "Something went wrong", "error", "❌");
    } finally {
      setOrganizing(false);
    }
  };

  const closePreview = () => {
    const url = preview?.url;
    setPreview(null);
    if (url) setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  const organizeAgain = () => { closePreview(); clearFile(); };

  const selectedCount = pages.filter(p => p.selected).length;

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
              <span style={{ color: "#111827", fontWeight: 600 }}>Organize PDF</span>
            </div>

            {/* Header */}
            <div className="merge-header">
              <h1 className="merge-title">Organize PDF</h1>
              <p className="merge-subtitle">Reorder, rotate, or delete pages. Drag to rearrange, right-click to rotate.</p>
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
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                    <polyline points="10 9 9 9 8 9"></polyline>
                    <path d="M18 11v6h-5" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M13 11h5M13 14h5" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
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
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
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

            {/* Pages Grid - The Organizer */}
            {pages.length > 0 && (
              <div style={{ border: "1px solid #e5e7eb", borderRadius: 12, background: "white" }}>
                {/* Toolbar */}
                <div style={{ padding: "16px 20px", borderBottom: "1px solid #e5e7eb", display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <button className="merge-btn-outline" onClick={selectAll} disabled={selectedCount === pages.length}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><path d="M9 9h6v6H9z"></path></svg>
                      Select All
                    </button>
                    <button className="merge-btn-outline" onClick={selectNone} disabled={selectedCount === 0}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>
                      Deselect
                    </button>
                  </div>
                  
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginLeft: "auto" }}>
                    <span style={{ fontSize: 13, color: "#6b7280" }}>
                      {selectedCount} of {pages.length} selected
                    </span>
                    {selectedCount > 0 && (
                      <>
                        <button className="merge-btn-outline" onClick={() => rotateSelected(90)}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 4v6h-6"></path><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"></path></svg>
                          Rotate +90°
                        </button>
                        <button className="merge-btn-outline" onClick={() => rotateSelected(-90)}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 4v6h6"></path><path d="M3.51 15a9 9 0 102.12-9.36L1 10"></path></svg>
                          Rotate -90°
                        </button>
                        <button className="merge-btn-outline" onClick={deleteSelected} style={{ color: "#ef4444", borderColor: "#fecaca" }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Pages Grid */}
                <div style={{ padding: "16px 20px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 12, maxHeight: "500px", overflow: "auto" }}>
                  {pages.map((page, displayIndex) => (
                    <div
                      key={page.index}
                      draggable
                      onDragStart={(e) => onDragStart(e, displayIndex)}
                      onDragOver={(e) => onDragOverItem(e, displayIndex)}
                      onDrop={(e) => onDropItem(e, displayIndex)}
                      onDragEnd={onDragEnd}
                      style={{ 
                        opacity: draggedIndex === displayIndex ? 0.5 : 1,
                        border: dragOverIndex === displayIndex ? "2px dashed #ef4444" : "none",
                        borderRadius: 8,
                        background: dragOverIndex === displayIndex ? "#fef2f2" : "transparent",
                        transition: "all 0.1s",
                      }}
                    >
                      <PageThumbnail
                        pageNum={page.index + 1}
                        rotation={page.rotation}
                        selected={page.selected}
                        onClick={toggleSelect}
                        onRotate={rotatePage}
                        onDelete={deletePage}
                        disabled={organizing}
                      />
                    </div>
                  ))}
                </div>

                {/* Empty state when all pages deleted */}
                {pages.length === 0 && (
                  <div style={{ padding: "60px 20px", textAlign: "center", color: "#6b7280" }}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: 16, color: "#d1d5db" }}>
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <line x1="7" y1="9" x2="17" y2="9" />
                      <line x1="7" y1="13" x2="17" y2="13" />
                      <line x1="7" y1="17" x2="12" y2="17" />
                    </svg>
                    <div style={{ fontSize: 15, fontWeight: 600, color: "#374151", marginBottom: 4 }}>All pages removed</div>
                    <div style={{ fontSize: 13 }}>Add a new PDF to continue</div>
                  </div>
                )}

                {/* Bottom Action Bar */}
                <div className="merge-bottom-bar">
                  <div style={{ fontSize: 13, color: "#6b7280" }}>
                    {pages.length} page{pages.length !== 1 ? "s" : ""} • {selectedCount} selected
                  </div>
                  <button 
                    className="merge-submit-btn"
                    style={{ background: pages.length > 0 ? "#ef4444" : "#9ca3af" }}
                    onClick={handleOrganize}
                    disabled={pages.length === 0 || organizing}
                  >
                    {organizing ? "Organizing…" : "Save Changes"}
                    {!organizing && (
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
              fileName="organized.pdf"
              fileSize={preview.size}
              pageCount={preview.pageCount}
              onClose={closePreview}
              onOrganizeAgain={organizeAgain}
            />
          )}

          <Toast toasts={toasts} />
        </main>
      </div>
    </>
  );
}

/* Sidebar component (inline to avoid import issues) */
function Sidebar() {
  const pathname = typeof window !== "undefined" ? window.location.pathname : "";
  
  const tools = [
    { href: "/merge", label: "Merge PDF", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg> },
    { href: "/img-to-pdf", label: "IMG to PDF", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg> },
    { href: "/split", label: "Split PDF", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="2" x2="12" y2="22" strokeDasharray="4 4"></line></svg> },
    { href: "/pdf-to-image", label: "PDF to Image", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><circle cx="12" cy="14" r="3"></circle></svg> },
    { href: "/organize", label: "Organize PDF", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline><path d="M18 11v6h-5" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M13 11h5M13 14h5" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/></svg> },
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
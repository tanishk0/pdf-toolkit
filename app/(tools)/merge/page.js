"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";

/* ── HELPERS ── */
function formatBytes(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function DragHandle() {
  return (
    <div className="file-drag-handle" style={{ padding: "0 8px", cursor: "grab", color: "#9ca3af" }} aria-label="Drag to reorder">
      <svg width="12" height="20" viewBox="0 0 12 20" fill="currentColor">
        <circle cx="4" cy="4" r="1.5" />
        <circle cx="8" cy="4" r="1.5" />
        <circle cx="4" cy="10" r="1.5" />
        <circle cx="8" cy="10" r="1.5" />
        <circle cx="4" cy="16" r="1.5" />
        <circle cx="8" cy="16" r="1.5" />
      </svg>
    </div>
  );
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



/* ── PREVIEW PANEL ── */
function PreviewPanel({ previewUrl, fileName, fileSize, onClose, onMergeAgain }) {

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
            <div className="preview-file-icon">📄</div>
            <div>
              <div className="preview-file-name">{fileName}</div>
              <div className="preview-file-meta">{fileSize} · Merged PDF</div>
            </div>
          </div>
          <div className="preview-header-actions">
            <button type="button" className="merge-btn-outline" onClick={onMergeAgain}>
              ↩ Merge Again
            </button>
            <button type="button" className="merge-dz-btn" style={{ marginBottom: 0 }} onClick={handleDownload}>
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
export default function MergePage() {
  const [files, setFiles] = useState([]);
  const [draggingOver, setDraggingOver] = useState(false);
  const [draggingIndex, setDraggingIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [merging, setMerging] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [preview, setPreview] = useState(null);

  const fileInputRef = useRef(null);
  const toastIdRef = useRef(0);

  const addToast = useCallback((message, type = "info", icon = "ℹ️") => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, message, type, icon }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  const addFiles = useCallback((incoming) => {
    const pdfs = Array.from(incoming).filter((f) => {
      if (f.type !== "application/pdf" && !f.name.endsWith(".pdf")) {
        addToast(`"${f.name}" is not a PDF – skipped`, "error", "❌");
        return false;
      }
      return true;
    });
    if (!pdfs.length) return;
    setFiles((prev) => [...prev, ...pdfs.map((f) => ({ id: crypto.randomUUID(), file: f }))]);
    addToast(`Added ${pdfs.length} file(s)`, "info", "📄");
  }, [addToast]);

  const onDrop = (e) => { e.preventDefault(); setDraggingOver(false); addFiles(e.dataTransfer.files); };
  const onDragOver = (e) => { e.preventDefault(); setDraggingOver(true); };
  const onDragLeave = (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDraggingOver(false); };

  const onItemDragStart = (e, index) => { setDraggingIndex(index); e.dataTransfer.effectAllowed = "move"; };
  const onItemDragOver = (e, index) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; if (index !== draggingIndex) setDragOverIndex(index); };
  const onItemDrop = (e, index) => {
    e.preventDefault();
    if (draggingIndex === null || draggingIndex === index) { setDraggingIndex(null); setDragOverIndex(null); return; }
    setFiles((prev) => {
      const next = [...prev];
      const [moved] = next.splice(draggingIndex, 1);
      next.splice(index, 0, moved);
      return next;
    });
    setDraggingIndex(null); setDragOverIndex(null);
  };
  const onItemDragEnd = () => { setDraggingIndex(null); setDragOverIndex(null); };

  const removeFile = (id) => setFiles((prev) => prev.filter((f) => f.id !== id));
  const clearAll = () => setFiles([]);

  const closePreview = () => { if (preview?.url) URL.revokeObjectURL(preview.url); setPreview(null); };
  const mergeAgain = () => { closePreview(); clearAll(); };

  const handleMerge = async () => {
    if (files.length < 2) return;
    setMerging(true);
    try {
      const formData = new FormData();
      files.forEach(({ file }) => formData.append("files", file));
      const res = await fetch("/api/merge", { method: "POST", body: formData });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Merge failed");
      const blob = await res.blob();
      setPreview({ url: URL.createObjectURL(blob), size: formatBytes(blob.size) });
      addToast("Merge successful! Preview ready.", "success", "✅");
    } catch (err) {
      addToast(err.message || "Something went wrong", "error", "❌");
    } finally {
      setMerging(false);
    }
  };

  return (
    <>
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
              <span style={{ color: "#111827", fontWeight: 600 }}>Merge PDF</span>
            </div>

            {/* Header */}
            <div className="merge-header">
              <h1 className="merge-title">Merge PDF</h1>
              <p className="merge-subtitle">Combine multiple PDF files into a single PDF in the order you want.</p>
            </div>

            {/* Dropzone */}
            <div
              className={`merge-dropzone${draggingOver ? " dragging" : ""}`}
              onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="merge-dz-icon">
                <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22 16V8C22 6.89543 22.8954 6 24 6H42L54 18V44C54 45.1046 53.1046 46 52 46H42" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M42 6V18H54" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <rect x="10" y="16" width="32" height="38" rx="2" fill="white" stroke="#d1d5db" strokeWidth="2"/>
                  <path d="M22 34C22 34 22 38 25 38C28 38 28 34 28 34V30C28 28 26.2091 26 24 26H22V34Z" stroke="#ef4444" strokeWidth="2"/>
                  <path d="M28 34C28 34 32 32 32 29C32 26 28 28 28 28" stroke="#ef4444" strokeWidth="2"/>
                  <path d="M22 34V40" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M22 28H20" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <h3 className="merge-dz-title">Drag and drop PDF files here</h3>
              <p className="merge-dz-or">or</p>
              <button className="merge-dz-btn" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                </svg>
                Choose Files
              </button>
              <p className="merge-dz-hint">Only PDF files are supported</p>
              <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" multiple className="dropzone-input" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
            </div>

            {/* File List Header */}
            <div className="merge-list-header">
              <h2 className="merge-list-title">Added files ({files.length})</h2>
              {files.length > 0 && (
                <div className="merge-list-actions">
                  <button className="merge-btn-outline" onClick={() => fileInputRef.current?.click()}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    Add More Files
                  </button>
                  <button className="merge-btn-outline" onClick={clearAll} style={{ color: "#ef4444" }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    Clear All
                  </button>
                </div>
              )}
            </div>

            {/* File List / Empty State */}
            {files.length === 0 ? (
              <div className="merge-empty-state">
                <div className="merge-empty-icon">
                  <svg width="48" height="48" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="16" y="12" width="32" height="40" rx="2" fill="white" stroke="#e5e7eb" strokeWidth="2"/>
                    <path d="M24 24H40M24 32H40M24 40H32" stroke="#e5e7eb" strokeWidth="2" strokeLinecap="round"/>
                    <rect x="22" y="16" width="32" height="40" rx="2" fill="white" stroke="#d1d5db" strokeWidth="2"/>
                    <path d="M30 28H46M30 36H46M30 44H38" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </div>
                <h3 className="merge-empty-title">No files added yet.</h3>
                <p className="merge-empty-sub">Add PDF files using the options above.</p>
              </div>
            ) : (
              <div className="merge-file-list">
                {files.map(({ id, file }, index) => (
                  <div
                    key={id}
                    className={`file-item${draggingIndex === index ? " dragging-item" : ""}${dragOverIndex === index && draggingIndex !== index ? " drag-over" : ""}`}
                    style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: "8px", padding: "12px 16px", display: "flex", alignItems: "center", gap: "12px", boxShadow: "0 1px 2px rgba(0,0,0,0.02)" }}
                    draggable
                    onDragStart={(e) => onItemDragStart(e, index)}
                    onDragOver={(e) => onItemDragOver(e, index)}
                    onDrop={(e) => onItemDrop(e, index)}
                    onDragEnd={onItemDragEnd}
                  >
                    <DragHandle />
                    <div style={{ flexShrink: 0, width: 32, height: 32, background: "#fef2f2", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "#ef4444" }}>
                      📄
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{file.name}</div>
                      <div style={{ fontSize: 12, color: "#6b7280" }}>{formatBytes(file.size)}</div>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#9ca3af", width: 24, textAlign: "center" }}>{index + 1}</div>
                    <button
                      type="button"
                      onClick={() => removeFile(id)}
                      style={{ background: "transparent", border: "none", color: "#9ca3af", cursor: "pointer", padding: 8, borderRadius: 4 }}
                      title="Remove"
                      onMouseOver={(e) => e.currentTarget.style.color = "#ef4444"}
                      onMouseOut={(e) => e.currentTarget.style.color = "#9ca3af"}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Bottom Action Bar */}
            <div className="merge-bottom-bar">
              <button className="arrange-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="9" cy="12" r="1"></circle>
                  <circle cx="9" cy="5" r="1"></circle>
                  <circle cx="9" cy="19" r="1"></circle>
                  <circle cx="15" cy="12" r="1"></circle>
                  <circle cx="15" cy="5" r="1"></circle>
                  <circle cx="15" cy="19" r="1"></circle>
                </svg>
                Arrange files
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>

              <button 
                className={`merge-submit-btn ${files.length >= 2 ? "ready" : ""}`}
                onClick={handleMerge}
                disabled={files.length < 2 || merging}
              >
                {merging ? "Merging…" : "Merge PDF"}
                {!merging && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                )}
              </button>
            </div>
          </div>
      
      {preview && (
        <PreviewPanel previewUrl={preview.url} fileName="merged.pdf" fileSize={preview.size} onClose={closePreview} onMergeAgain={mergeAgain} />
      )}

      <Toast toasts={toasts} />
    </>
  );
}

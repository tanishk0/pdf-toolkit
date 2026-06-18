"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";

/* ── HELPERS ── */
const ACCEPTED = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const ACCEPTED_EXT = [".jpg", ".jpeg", ".png", ".webp"];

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

function ImageThumb({ file }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  if (!src) return <div style={{ width: 32, height: 32, background: "#f3f4f6", borderRadius: 6 }} />;
  return (
    <img
      src={src}
      alt={file.name}
      style={{ width: 32, height: 32, objectFit: "cover", display: "block", flexShrink: 0, borderRadius: 6 }}
    />
  );
}

/* ── PREVIEW PANEL ── */
function PreviewPanel({ previewUrl, fileName, fileSize, onClose, onConvertAgain }) {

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
            <div className="preview-file-icon" style={{ background: "#dcfce7", color: "#00a650" }}>📄</div>
            <div>
              <div className="preview-file-name">{fileName}</div>
              <div className="preview-file-meta">{fileSize} · PDF from images</div>
            </div>
          </div>
          <div className="preview-header-actions">
            <button type="button" className="merge-btn-outline" onClick={onConvertAgain}>
              ↩ Convert Again
            </button>
            <button type="button" className="merge-dz-btn" style={{ background: "#00a650", color: "white", border: "none", marginBottom: 0 }} onClick={handleDownload}>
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
export default function ImgToPdfPage() {
  const [images, setImages] = useState([]);
  const [draggingOver, setDraggingOver] = useState(false);
  const [draggingIndex, setDraggingIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [converting, setConverting] = useState(false);
  const [preview, setPreview] = useState(null);
  const [toasts, setToasts] = useState([]);
  
  // Settings
  const [pageSize, setPageSize] = useState("A4");
  const [orientation, setOrientation] = useState("Portrait");
  const [margin, setMargin] = useState("Normal");
  const [imageFit, setImageFit] = useState("Fit to page");

  const fileInputRef = useRef(null);
  const toastIdRef = useRef(0);

  const addToast = useCallback((message, type = "info", icon = "ℹ️") => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, message, type, icon }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  const addImages = useCallback((incoming) => {
    const valid = Array.from(incoming).filter((f) => {
      const ok = ACCEPTED.includes(f.type) || ACCEPTED_EXT.some((e) => f.name.toLowerCase().endsWith(e));
      if (!ok) { addToast(`"${f.name}" is not a supported image`, "error", "❌"); }
      return ok;
    });
    if (!valid.length) return;
    setImages((prev) => [...prev, ...valid.map((f) => ({ id: crypto.randomUUID(), file: f }))]);
    addToast(valid.length === 1 ? `Added 1 image` : `Added ${valid.length} images`, "info", "🖼️");
  }, [addToast]);

  const onDrop = (e) => { e.preventDefault(); setDraggingOver(false); addImages(e.dataTransfer.files); };
  const onDragOver = (e) => { e.preventDefault(); setDraggingOver(true); };
  const onDragLeave = (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDraggingOver(false); };

  const onItemDragStart = (e, index) => { setDraggingIndex(index); e.dataTransfer.effectAllowed = "move"; };
  const onItemDragOver = (e, index) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; if (index !== draggingIndex) setDragOverIndex(index); };
  const onItemDrop = (e, index) => {
    e.preventDefault();
    if (draggingIndex === null || draggingIndex === index) { setDraggingIndex(null); setDragOverIndex(null); return; }
    setImages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(draggingIndex, 1);
      next.splice(index, 0, moved);
      return next;
    });
    setDraggingIndex(null); setDragOverIndex(null);
  };
  const onItemDragEnd = () => { setDraggingIndex(null); setDragOverIndex(null); };

  const removeImage = (id) => setImages((prev) => prev.filter((f) => f.id !== id));
  const clearAll = () => setImages([]);

  const closePreview = () => { if (preview?.url) URL.revokeObjectURL(preview.url); setPreview(null); };
  const convertAgain = () => { closePreview(); clearAll(); };

  const handleConvert = async () => {
    if (images.length === 0) return;
    setConverting(true);
    try {
      const formData = new FormData();
      for (const { file } of images) {
        let uploadFile = file;
        if (file.type === "image/webp") {
          addToast(`Converting WebP image...`, "info", "⚙️");
          const img = new Image();
          const url = URL.createObjectURL(file);
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            img.src = url;
          });
          const cvs = document.createElement("canvas");
          cvs.width = img.width;
          cvs.height = img.height;
          cvs.getContext("2d").drawImage(img, 0, 0);
          const blob = await new Promise(r => cvs.toBlob(r, "image/jpeg", 0.95));
          uploadFile = new File([blob], file.name.replace(/\.webp$/i, ".jpg"), { type: "image/jpeg" });
          URL.revokeObjectURL(url);
        }
        formData.append("images", uploadFile);
      }
      formData.append("pageSize", pageSize);
      formData.append("orientation", orientation);
      formData.append("margin", margin);
      formData.append("imageFit", imageFit);

      const res = await fetch("/api/img-to-pdf", { method: "POST", body: formData });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Conversion failed");
      const blob = await res.blob();
      setPreview({ url: URL.createObjectURL(blob), size: formatBytes(blob.size) });
      addToast("Converted successfully! Preview ready.", "success", "✅");
    } catch (err) {
      addToast(err.message || "Something went wrong", "error", "❌");
    } finally {
      setConverting(false);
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
          <span style={{ color: "#111827", fontWeight: 600 }}>IMG to PDF</span>
        </div>

        {/* Header */}
        <div className="merge-header">
          <h1 className="merge-title">IMG to PDF</h1>
          <p className="merge-subtitle">Convert your images (JPG, PNG, WebP) to a single PDF file.</p>
        </div>

        {/* Dropzone */}
        <div
          className={`merge-dropzone${draggingOver ? " dragging" : ""}`}
          style={{ borderColor: draggingOver ? "#00a650" : "#d1d5db" }}
          onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="merge-dz-icon">
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22 16V8C22 6.89543 22.8954 6 24 6H42L54 18V44C54 45.1046 53.1046 46 52 46H42" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M42 6V18H54" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <rect x="10" y="16" width="32" height="38" rx="2" fill="white" stroke="#d1d5db" strokeWidth="2"/>
              <circle cx="20" cy="26" r="3" fill="#00a650" />
              <path d="M12 44L20 34L26 40L32 30L40 44" stroke="#00a650" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h3 className="merge-dz-title">Drag and drop images here</h3>
          <p className="merge-dz-or">or</p>
          <button className="merge-dz-btn" style={{ background: "#00a650", color: "white", border: "none" }} onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
            </svg>
            Choose Images
          </button>
          <p className="merge-dz-hint">Only JPG, PNG and WebP images are supported.</p>
          <input ref={fileInputRef} type="file" accept={ACCEPTED.join(",")} multiple className="dropzone-input" onChange={(e) => { addImages(e.target.files); e.target.value = ""; }} />
        </div>

        {/* File List Header */}
        <div className="merge-list-header">
          <h2 className="merge-list-title">Added images ({images.length})</h2>
          {images.length > 0 && (
            <div className="merge-list-actions">
              <button className="merge-btn-outline" onClick={() => fileInputRef.current?.click()}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                Add More Images
              </button>
              <button className="merge-btn-outline" onClick={clearAll}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                Clear All
              </button>
            </div>
          )}
        </div>

        {/* File List / Empty State */}
        {images.length === 0 ? (
          <div className="merge-empty-state">
            <div className="merge-empty-icon">
              <svg width="48" height="48" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="16" y="12" width="32" height="40" rx="2" fill="white" stroke="#e5e7eb" strokeWidth="2"/>
                <path d="M16 40L24 32L30 38L36 28L48 40" stroke="#e5e7eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="26" cy="24" r="3" fill="#e5e7eb"/>
                <rect x="22" y="16" width="32" height="40" rx="2" fill="white" stroke="#d1d5db" strokeWidth="2"/>
                <path d="M22 44L30 36L36 42L42 32L54 44" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="32" cy="28" r="3" fill="#d1d5db"/>
              </svg>
            </div>
            <h3 className="merge-empty-title">No images added yet.</h3>
            <p className="merge-empty-sub">Add images using the options above.</p>
          </div>
        ) : (
          <div className="merge-file-list">
            {images.map(({ id, file }, index) => (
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
                <ImageThumb file={file} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{file.name}</div>
                  <div style={{ fontSize: 12, color: "#6b7280" }}>{formatBytes(file.size)}</div>
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#9ca3af", width: 24, textAlign: "center" }}>{index + 1}</div>
                <button
                  type="button"
                  onClick={() => removeImage(id)}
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
        <div className="merge-bottom-bar" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "16px" }}>
          <div className="action-bar" style={{ display: "flex", flexWrap: "wrap", gap: "24px" }}>
            {/* Page Size */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#4b5563" }}>Page size</label>
              <select 
                value={pageSize} 
                onChange={e => setPageSize(e.target.value)}
                style={{ padding: "8px 12px", borderRadius: 6, border: "1px solid #d1d5db", fontSize: 14, minWidth: 100, background: "white" }}
              >
                <option value="A4">A4</option>
                <option value="Letter">Letter</option>
                <option value="Fit">Fit to Image</option>
              </select>
            </div>

            {/* Orientation */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#4b5563" }}>Orientation</label>
              <div style={{ display: "flex", background: "white", borderRadius: 6, border: "1px solid #d1d5db", overflow: "hidden" }}>
                <button 
                  onClick={() => setOrientation("Portrait")}
                  style={{ padding: "8px 12px", border: "none", background: orientation === "Portrait" ? "#f0fdf4" : "white", color: orientation === "Portrait" ? "#00a650" : "#4b5563", fontSize: 14, display: "flex", alignItems: "center", gap: 6, borderRight: "1px solid #d1d5db", cursor: "pointer", fontWeight: orientation === "Portrait" ? 600 : 400 }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect></svg>
                  Portrait
                </button>
                <button 
                  onClick={() => setOrientation("Landscape")}
                  style={{ padding: "8px 12px", border: "none", background: orientation === "Landscape" ? "#f0fdf4" : "white", color: orientation === "Landscape" ? "#00a650" : "#4b5563", fontSize: 14, display: "flex", alignItems: "center", gap: 6, cursor: "pointer", fontWeight: orientation === "Landscape" ? 600 : 400 }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" ry="2"></rect></svg>
                  Landscape
                </button>
              </div>
            </div>

            {/* Margin */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#4b5563" }}>Margin</label>
              <select 
                value={margin} 
                onChange={e => setMargin(e.target.value)}
                style={{ padding: "8px 12px", borderRadius: 6, border: "1px solid #d1d5db", fontSize: 14, minWidth: 100, background: "white" }}
              >
                <option value="No Margin">No Margin</option>
                <option value="Small">Small</option>
                <option value="Normal">Normal</option>
                <option value="Large">Large</option>
              </select>
            </div>

            {/* Image fit */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#4b5563" }}>Image fit</label>
              <select 
                value={imageFit} 
                onChange={e => setImageFit(e.target.value)}
                style={{ padding: "8px 12px", borderRadius: 6, border: "1px solid #d1d5db", fontSize: 14, minWidth: 120, background: "white" }}
              >
                <option value="Fit to page">Fit to page</option>
                <option value="Fill page">Fill page</option>
                <option value="Original size">Original size</option>
              </select>
            </div>
          </div>

          <button 
            className={`merge-submit-btn ${images.length >= 1 ? "ready" : ""}`}
            style={{ background: images.length >= 1 ? "#00a650" : "#e5e7eb" }}
            onClick={handleConvert}
            disabled={images.length === 0 || converting}
          >
            {converting ? "Converting…" : "Convert to PDF"}
            {!converting && (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            )}
          </button>
        </div>
      </div>

      {preview && (
        <PreviewPanel previewUrl={preview.url} fileName="images.pdf" fileSize={preview.size} onClose={closePreview} onConvertAgain={convertAgain} />
      )}

      <Toast toasts={toasts} />
    </>
  );
}

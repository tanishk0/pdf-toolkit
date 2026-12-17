"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";

/* ── HELPERS ── */
function formatBytes(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.substring(0, 2), 16) / 255,
    g: parseInt(h.substring(2, 4), 16) / 255,
    b: parseInt(h.substring(4, 6), 16) / 255,
  };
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

function PreviewPanel({ previewUrl, fileName, fileSize, onClose, onWatermarkAgain }) {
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
            <div className="preview-file-icon" style={{ background: "#fef2f2", color: "#e11d48" }}>💧</div>
            <div>
              <div className="preview-file-name">{fileName}</div>
              <div className="preview-file-meta">{fileSize} · Watermarked PDF</div>
            </div>
          </div>
          <div className="preview-header-actions">
            <button type="button" className="merge-btn-outline" onClick={onWatermarkAgain}>
              ↩ Watermark Again
            </button>
            <button type="button" className="merge-dz-btn" style={{ background: "#e11d48", color: "white", border: "none", marginBottom: 0 }} onClick={handleDownload}>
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

/* Position icon SVG data (pre-rendered to avoid JSX conditionals inside SVG) */
const POSITION_ICONS = {
  center: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"></rect><path d="M10 10L14 14M14 10L10 14"></path></svg>`,
  "top-left": `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="6" height="6" rx="1"></rect></svg>`,
  "top-right": `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="14" y="4" width="6" height="6" rx="1"></rect></svg>`,
  "bottom-left": `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="14" width="6" height="6" rx="1"></rect></svg>`,
  "bottom-right": `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="14" y="14" width="6" height="6" rx="1"></rect></svg>`,
  diagonal: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 6L18 18"></path></svg>`,
};

const CHECK_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

/* ── MAIN COMPONENT ── */
export default function WatermarkPage() {
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfViewUrl, setPdfViewUrl] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [watermarking, setWatermarking] = useState(false);
  const [preview, setPreview] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Watermark settings
  const [watermarkText, setWatermarkText] = useState("CONFIDENTIAL");
  const [opacity, setOpacity] = useState(0.3);
  const [rotation, setRotation] = useState(45);
  const [fontSize, setFontSize] = useState(48);
  const [position, setPosition] = useState("center");
  const [color, setColor] = useState("#808080");
  const [pages, setPages] = useState("all"); // all, custom
  const [customPages, setCustomPages] = useState("");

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
      const { PDFDocument } = await import("pdf-lib");
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      setPageCount(pdf.getPageCount());
      addToast(`Loaded ${pdf.getPageCount()} page${pdf.getPageCount() !== 1 ? "s" : ""}`, "info", "📄");
    } catch (err) {
      addToast("Could not read PDF", "error", "❌");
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
  };

  const onDrop = (e) => { e.preventDefault(); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); };
  const onDragOver = (e) => { e.preventDefault(); };
  const onDragLeave = (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setLoadingInfo(false); };

  const handleWatermark = async () => {
    if (!pdfFile) return;
    setWatermarking(true);
    try {
      const { PDFDocument, rgb, degrees } = await import("pdf-lib");

      const arrayBuffer = await pdfFile.arrayBuffer();
      const srcDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

      const totalPages = srcDoc.getPageCount();
      const pageIndices =
        pages === "all"
          ? Array.from({ length: totalPages }, (_, i) => i)
          : customPages
              .split(",")
              .map((p) => parseInt(p.trim(), 10) - 1)
              .filter((p) => !isNaN(p) && p >= 0 && p < totalPages);

      if (!pageIndices.length) {
        addToast("No valid pages selected", "error", "⚠️");
        return;
      }

      const { r, g, b } = hexToRgb(color);
      const helveticaFont = await srcDoc.embedFont("Helvetica");

      for (const idx of pageIndices) {
        const page = srcDoc.getPage(idx);
        const { width, height } = page.getSize();

        const textWidth = helveticaFont.widthOfTextAtSize(watermarkText, fontSize);
        const textHeight = fontSize;

        let x, y, angle;
        switch (position) {
          case "top-left":
            x = 40;
            y = height - 40 - textHeight;
            angle = 0;
            break;
          case "top-right":
            x = width - textWidth - 40;
            y = height - 40 - textHeight;
            angle = 0;
            break;
          case "bottom-left":
            x = 40;
            y = 40;
            angle = 0;
            break;
          case "bottom-right":
            x = width - textWidth - 40;
            y = 40;
            angle = 0;
            break;
          case "center":
            x = (width - textWidth) / 2;
            y = (height + textHeight) / 2;
            angle = rotation;
            break;
          case "diagonal":
            x = (width - textWidth) / 4;
            y = (height + textHeight) / 4;
            angle = rotation;
            break;
          default:
            x = (width - textWidth) / 2;
            y = (height + textHeight) / 2;
            angle = rotation;
        }

        page.drawText(watermarkText, {
          x,
          y,
          size: fontSize,
          font: helveticaFont,
          color: rgb(r, g, b),
          opacity,
          rotate: degrees(angle),
        });
      }

      const pdfBytes = await srcDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);

      setPreview({ url, size: formatBytes(blob.size) });
      addToast("Watermark applied successfully!", "success", "✅");
    } catch (err) {
      console.error(err);
      addToast("Watermark failed", "error", "❌");
    } finally {
      setWatermarking(false);
    }
  };

  const closePreview = () => {
    const url = preview?.url;
    setPreview(null);
    if (url) setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  const watermarkAgain = () => { closePreview(); clearFile(); };

  const positionOptions = [
    { value: "center", label: "Center", desc: "Rotated diagonal across center" },
    { value: "top-left", label: "Top Left", desc: "Horizontal, top-left corner" },
    { value: "top-right", label: "Top Right", desc: "Horizontal, top-right corner" },
    { value: "bottom-left", label: "Bottom Left", desc: "Horizontal, bottom-left corner" },
    { value: "bottom-right", label: "Bottom Right", desc: "Horizontal, bottom-right corner" },
    { value: "diagonal", label: "Diagonal", desc: "Rotated, starting from top-left" },
  ];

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
              <span style={{ color: "#111827", fontWeight: 600 }}>Watermark PDF</span>
            </div>

            {/* Header */}
            <div className="merge-header">
              <h1 className="merge-title">Watermark PDF</h1>
              <p className="merge-subtitle">Add text watermarks to your PDF pages. Position, rotate, and style as needed.</p>
            </div>

            {/* Dropzone / File Card */}
            {!pdfFile ? (
              <div
                className="merge-dropzone"
                onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="merge-dz-icon">
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <path d="M14 15L16 17L20 13L14 15Z" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                    <path d="M14 15L16 17L20 13" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                    <path d="M16 17L20 13" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  </svg>
                </div>
                <h3 className="merge-dz-title">Drop your PDF here</h3>
                <p className="merge-dz-or">or</p>
                <button className="merge-dz-btn" style={{ background: "#e11d48", color: "white", border: "none" }} onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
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
                  <div style={{ width: 40, height: 40, background: "#fef2f2", color: "#e11d48", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><path d="M14 15L16 17L20 13L14 15Z" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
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
                  <button onClick={() => fileInputRef.current?.click()} style={{ border: "1px solid #e11d48", background: "white", color: "#e11d48", padding: "8px 16px", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
                    Replace PDF
                  </button>
                </div>
              </div>
            )}

            {/* Watermark Settings Panel */}
            {pdfFile && (
              <div style={{ border: "1px solid #e5e7eb", borderRadius: 12, background: "white", padding: "24px", marginBottom: 24 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "#111827", marginBottom: 16 }}>Watermark Settings</h3>

                {/* Text Input */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "#4b5563" }}>Watermark text</label>
                  <input
                    type="text"
                    value={watermarkText}
                    onChange={e => setWatermarkText(e.target.value)}
                    placeholder="e.g. CONFIDENTIAL, DRAFT, Sample"
                    style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 14, outline: "none", width: "100%", maxWidth: 400 }}
                  />
                </div>

                {/* Controls Grid */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 20 }}>
                  {/* Opacity */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <label style={{ fontSize: 13, fontWeight: 600, color: "#4b5563" }}>Opacity</label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={opacity}
                      onChange={e => setOpacity(parseFloat(e.target.value))}
                      style={{ width: "100%", cursor: "pointer" }}
                    />
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#6b7280" }}>
                      <span>Transparent</span>
                      <span>{Math.round(opacity * 100)}%</span>
                      <span>Opaque</span>
                    </div>
                  </div>

                  {/* Rotation */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <label style={{ fontSize: 13, fontWeight: 600, color: "#4b5563" }}>Rotation (degrees)</label>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      step="15"
                      value={rotation}
                      onChange={e => setRotation(parseInt(e.target.value, 10))}
                      style={{ width: "100%", cursor: "pointer" }}
                    />
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#6b7280" }}>
                      <span>0°</span>
                      <span>{rotation}°</span>
                      <span>360°</span>
                    </div>
                  </div>

                  {/* Font Size */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <label style={{ fontSize: 13, fontWeight: 600, color: "#4b5563" }}>Font size</label>
                    <input
                      type="range"
                      min="12"
                      max="120"
                      step="4"
                      value={fontSize}
                      onChange={e => setFontSize(parseInt(e.target.value, 10))}
                      style={{ width: "100%", cursor: "pointer" }}
                    />
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#6b7280" }}>
                      <span>Small</span>
                      <span>{fontSize}pt</span>
                      <span>Large</span>
                    </div>
                  </div>

                  {/* Color */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <label style={{ fontSize: 13, fontWeight: 600, color: "#4b5563" }}>Color</label>
                    <input
                      type="color"
                      value={color}
                      onChange={e => setColor(e.target.value)}
                      style={{ width: "100%", height: 40, border: "none", borderRadius: 8, cursor: "pointer", background: "none" }}
                    />
                    <div style={{ fontSize: 12, color: "#6b7280" }}>{color}</div>
                  </div>
                </div>

                {/* Position Grid */}
                <div style={{ marginBottom: 20 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "#4b5563", marginBottom: 8, display: "block" }}>Position</label>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                    {positionOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPosition(opt.value)}
                        style={{
                          border: position === opt.value ? `2px solid #e11d48` : "1px solid #e5e7eb",
                          borderRadius: 10,
                          padding: "14px",
                          background: position === opt.value ? "#fef2f2" : "white",
                          cursor: "pointer",
                          textAlign: "left",
                          transition: "all 0.2s",
                          display: "flex",
                          flexDirection: "column",
                          gap: 6,
                        }}
                        onMouseOver={(e) => {
                          if (position !== opt.value) {
                            e.currentTarget.style.borderColor = "#e11d48";
                            e.currentTarget.style.background = "#fef2f2";
                          }
                        }}
                        onMouseOut={(e) => {
                          if (position !== opt.value) {
                            e.currentTarget.style.borderColor = "#e5e7eb";
                            e.currentTarget.style.background = "white";
                          }
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div
                            dangerouslySetInnerHTML={{ __html: POSITION_ICONS[opt.value] }}
                            style={{ width: 18, height: 18 }}
                          />
                          <div>
                            <div style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>{opt.label}</div>
                            <div style={{ fontSize: 11, color: "#6b7280" }}>{opt.desc}</div>
                          </div>
                        </div>
                        {position === opt.value && (
                          <div
                            dangerouslySetInnerHTML={{ __html: CHECK_ICON }}
                            style={{ width: 16, height: 16 }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pages Selection */}
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "#4b5563", marginBottom: 8 }}>Apply to pages</label>
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                      <input type="radio" name="pages" checked={pages === "all"} onChange={() => setPages("all")} style={{ accentColor: "#e11d48" }} />
                      All pages
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                      <input type="radio" name="pages" checked={pages === "custom"} onChange={() => setPages("custom")} style={{ accentColor: "#e11d48" }} />
                      Custom:{" "}
                      <input
                        type="text"
                        value={customPages}
                        onChange={e => setCustomPages(e.target.value)}
                        placeholder="e.g. 1, 3, 5-7"
                        style={{ padding: "4px 8px", borderRadius: 4, border: "1px solid #e5e7eb", fontSize: 12, width: 120 }}
                        disabled={pages !== "custom"}
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Action Bar */}
            <div className="merge-bottom-bar">
              <div style={{ fontSize: 13, color: "#6b7280" }}>
                {pdfFile ? `${pageCount} page${pageCount !== 1 ? "s" : ""} • ${formatBytes(pdfFile.size)}` : "No file selected"}
              </div>
              <button
                className="merge-submit-btn"
                style={{ background: pdfFile ? "#e11d48" : "#9ca3af" }}
                onClick={handleWatermark}
                disabled={!pdfFile || watermarking}
              >
                {watermarking ? "Applying…" : "Apply Watermark"}
                {!watermarking && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                )}
              </button>
            </div>

            {/* Tips */}
            {!pdfFile && (
              <div style={{ background: "#f9fafb", borderRadius: 12, padding: "24px", display: "flex", alignItems: "center", gap: 16, marginTop: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "#fef2f2", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    <polyline points="9 12 11 14 15 10"></polyline>
                  </svg>
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: "#111827", marginBottom: 4 }}>Your files are safe with us</div>
                  <div style={{ fontSize: 14, color: "#6b7280" }}>Your files are processed locally in your browser. Nothing is uploaded to any server.</div>
                </div>
              </div>
            )}
          </div>

          {preview && (
            <PreviewPanel
              previewUrl={preview.url}
              fileName="watermarked.pdf"
              fileSize={preview.size}
              onClose={closePreview}
              onWatermarkAgain={watermarkAgain}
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
    { href: "/compress", label: "Compress PDF", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"></path><path d="M14 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"></path><path d="M10 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"></path></svg> },
    { href: "/watermark", label: "Watermark PDF", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><path d="M14 15L16 17L20 13L14 15Z" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg> },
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

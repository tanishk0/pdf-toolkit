"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";

/* ── HELPERS ── */
function formatBytes(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function parseRangeString(str, maxPage) {
  const result = new Set();
  str.split(",").forEach((part) => {
    const p = part.trim();
    if (!p) return;
    if (p.includes("-")) {
      const [a, b] = p.split("-").map(Number);
      if (!isNaN(a) && !isNaN(b))
        for (let i = Math.max(1, a); i <= Math.min(maxPage, b); i++) result.add(i);
    } else {
      const n = Number(p);
      if (!isNaN(n) && n >= 1 && n <= maxPage) result.add(n);
    }
  });
  return result;
}

function Toast({ toasts }) {
  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span>{t.icon}</span><span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

function PreviewPanel({ previewUrl, fileName, fileSize, pageCount, onClose, onSplitAgain }) {
  return (
    <div className="preview-overlay" role="dialog" aria-modal="true">
      <div className="preview-panel">
        <div className="preview-header">
          <div className="preview-header-left">
            <div className="preview-file-icon" style={{ background: "#f3e8ff", color: "#7c3aed" }}>✂️</div>
            <div>
              <div className="preview-file-name">{fileName}</div>
              <div className="preview-file-meta">{fileSize} · {pageCount} page{pageCount !== 1 ? "s" : ""} extracted</div>
            </div>
          </div>
          <div className="preview-header-actions">
            <button id="split-again-btn" type="button" className="merge-btn-outline" onClick={onSplitAgain}>↩ Split Again</button>
            <a
              id="download-split-btn"
              href={previewUrl}
              download={fileName}
              className="merge-dz-btn"
              style={{ background: "#7c3aed", color: "white", border: "none", textDecoration: "none", marginBottom: 0 }}
            >
              ⬇ Download PDF
            </a>
            <button type="button" className="preview-close-btn" onClick={onClose} style={{ marginLeft: 8 }}>✕</button>
          </div>
        </div>
        <div className="preview-body">
          <iframe id="pdf-preview-frame" src={previewUrl} title="Split PDF" className="preview-iframe" />
        </div>
      </div>
    </div>
  );
}

export default function SplitPage() {
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfViewUrl, setPdfViewUrl] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [selectedPages, setSelectedPages] = useState(new Set());
  const [rangeInput, setRangeInput] = useState("");
  const [draggingOver, setDraggingOver] = useState(false);
  const [splitting, setSplitting] = useState(false);
  const [preview, setPreview] = useState(null);
  const [toasts, setToasts] = useState([]);
  
  // UI states
  const [activeTab, setActiveTab] = useState("All"); // All, Odd, Even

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
    setSelectedPages(new Set());
    setRangeInput("");
    setActiveTab("All");

    const viewUrl = URL.createObjectURL(file);
    setPdfViewUrl(viewUrl);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/split/info", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not read PDF");
      setPageCount(data.pageCount);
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
    setSelectedPages(new Set());
    setRangeInput("");
    setActiveTab("All");
  };

  const onDrop = (e) => { e.preventDefault(); setDraggingOver(false); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); };
  const onDragOver = (e) => { e.preventDefault(); setDraggingOver(true); };
  const onDragLeave = (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDraggingOver(false); };

  const selectAll = () => {
    setActiveTab("All");
    if (!pageCount) return;
    setSelectedPages(new Set(Array.from({ length: pageCount }, (_, i) => i + 1)));
  };

  const selectOdd = () => {
    setActiveTab("Odd");
    if (!pageCount) return;
    const odd = new Set();
    for (let i = 1; i <= pageCount; i += 2) odd.add(i);
    setSelectedPages(odd);
  };

  const selectEven = () => {
    setActiveTab("Even");
    if (!pageCount) return;
    const even = new Set();
    for (let i = 2; i <= pageCount; i += 2) even.add(i);
    setSelectedPages(even);
  };

  const clearPages = () => {
    setActiveTab("");
    setSelectedPages(new Set());
    setRangeInput("");
  };

  const applyRange = () => {
    if (!pageCount) return;
    const parsed = parseRangeString(rangeInput, pageCount);
    if (!parsed.size) { addToast("No valid pages in that range", "error", "⚠️"); return; }
    setActiveTab("");
    setSelectedPages(parsed);
    addToast(`Selected ${parsed.size} page${parsed.size !== 1 ? "s" : ""}`, "info", "✅");
  };

  const handleSplit = async () => {
    if (!pdfFile || !selectedPages.size) { addToast("Select at least one page", "error", "⚠️"); return; }
    setSplitting(true);
    try {
      const fd = new FormData();
      fd.append("file", pdfFile);
      fd.append("pages", [...selectedPages].sort((a, b) => a - b).join(","));
      const res = await fetch("/api/split", { method: "POST", body: fd });
      if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err.error || "Split failed"); }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setPreview({ url, size: formatBytes(blob.size), pageCount: selectedPages.size });
      addToast("Split complete!", "success", "✅");
    } catch (err) {
      addToast(err.message || "Something went wrong", "error", "❌");
    } finally {
      setSplitting(false);
    }
  };

  const closePreview = () => {
    const url = preview?.url;
    setPreview(null);
    if (url) setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  const splitAgain = () => { closePreview(); clearFile(); };

  const selCount = selectedPages.size;

  return (
    <>
      <div className="responsive-two-column">
        
        {/* LEFT MAIN CONTENT */}
        <div className="responsive-main-left">
          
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
            <span style={{ color: "#111827", fontWeight: 600 }}>Split PDF</span>
          </div>

          <div style={{ textAlign: "center" }}>
            <h1 className="merge-title" style={{ fontSize: 28, marginBottom: 8 }}>Split PDF</h1>
            <p className="merge-subtitle">Select individual pages or a range to extract into a new PDF.</p>
          </div>

          {!pdfFile ? (
            <>
              <div
                className={`merge-dropzone${draggingOver ? " dragging" : ""}`}
                style={{ borderColor: draggingOver ? "#7c3aed" : "#d1d5db", padding: "60px 40px" }}
                onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="merge-dz-icon" style={{ width: 80, height: 80, background: "#f3e8ff", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <line x1="12" y1="2" x2="12" y2="22" strokeDasharray="4 4"></line>
                  </svg>
                </div>
                <h3 className="merge-dz-title" style={{ fontSize: 20 }}>Drop your PDF here</h3>
                <p className="merge-dz-or">or</p>
                <button className="merge-dz-btn" style={{ background: "#7c3aed", color: "white", border: "none", fontSize: 16, padding: "12px 24px" }} onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                  </svg>
                  Choose PDF
                </button>
                <p className="merge-dz-hint" style={{ marginTop: 16 }}>One PDF at a time • Max file size 100MB</p>
                <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" className="dropzone-input" onChange={(e) => { if (e.target.files[0]) handleFile(e.target.files[0]); e.target.value = ""; }} />
              </div>

              <div style={{ background: "#f9fafb", borderRadius: 12, padding: "24px", display: "flex", alignItems: "center", gap: 16, marginTop: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "#ede9fe", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    <polyline points="9 12 11 14 15 10"></polyline>
                  </svg>
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: "#111827", marginBottom: 4 }}>Your files are safe with us</div>
                  <div style={{ fontSize: 14, color: "#6b7280" }}>Your files are never stored on our servers. All processing happens in your browser.</div>
                </div>
              </div>
            </>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", height: "600px", border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden", background: "#f3f4f6" }}>
              <div style={{ padding: "12px 16px", background: "white", borderBottom: "1px solid #e5e7eb", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 32, height: 32, background: "#f3e8ff", color: "#7c3aed", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 6 }}>📄</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#111827", maxWidth: 300, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{pdfFile.name}</div>
                    <div style={{ fontSize: 12, color: "#6b7280" }}>{formatBytes(pdfFile.size)} {pageCount > 0 && `• ${pageCount} pages`}</div>
                  </div>
                </div>
                <button onClick={clearFile} style={{ fontSize: 13, color: "#ef4444", background: "none", border: "none", cursor: "pointer", fontWeight: 500 }}>✕ Remove</button>
              </div>
              
              <div style={{ flex: 1, position: "relative" }}>
                {pdfViewUrl ? (
                  <iframe src={pdfViewUrl} style={{ width: "100%", height: "100%", border: "none" }} />
                ) : (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "#6b7280" }}>Loading PDF...</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT PANEL (FIXED WIDTH) */}
        <div className="responsive-panel-right">
          
          {/* Pages Panel */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "#111827" }}>Pages</h3>
              <button style={{ background: "none", border: "none", color: "#7c3aed", fontSize: 13, display: "flex", alignItems: "center", gap: 4, cursor: "pointer", fontWeight: 500 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                How to select
              </button>
            </div>
            
            <div style={{ display: "flex", borderRadius: 8, border: "1px solid #e5e7eb", overflow: "hidden", marginBottom: 16, background: "white" }}>
              <button onClick={selectAll} disabled={!pdfFile} style={{ flex: 1, padding: "10px 0", border: "none", background: activeTab === "All" ? "#f3e8ff" : "white", color: activeTab === "All" ? "#7c3aed" : "#4b5563", fontSize: 14, fontWeight: 500, cursor: pdfFile ? "pointer" : "not-allowed", borderRight: "1px solid #e5e7eb", transition: "all 0.2s" }}>All</button>
              <button onClick={selectOdd} disabled={!pdfFile} style={{ flex: 1, padding: "10px 0", border: "none", background: activeTab === "Odd" ? "#f3e8ff" : "white", color: activeTab === "Odd" ? "#7c3aed" : "#4b5563", fontSize: 14, fontWeight: 500, cursor: pdfFile ? "pointer" : "not-allowed", borderRight: "1px solid #e5e7eb", transition: "all 0.2s" }}>Odd pages</button>
              <button onClick={selectEven} disabled={!pdfFile} style={{ flex: 1, padding: "10px 0", border: "none", background: activeTab === "Even" ? "#f3e8ff" : "white", color: activeTab === "Even" ? "#7c3aed" : "#4b5563", fontSize: 14, fontWeight: 500, cursor: pdfFile ? "pointer" : "not-allowed", transition: "all 0.2s" }}>Even pages</button>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <input 
                type="text" 
                value={rangeInput}
                onChange={e => setRangeInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && applyRange()}
                disabled={!pdfFile}
                placeholder="e.g. 1, 3, 5, 7-9" 
                style={{ flex: 1, padding: "10px 12px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 14, outline: "none" }} 
              />
              <button 
                onClick={applyRange}
                disabled={!pdfFile}
                style={{ background: "#7c3aed", color: "white", border: "none", borderRadius: 8, padding: "0 16px", fontSize: 14, fontWeight: 500, cursor: pdfFile ? "pointer" : "not-allowed", opacity: pdfFile ? 1 : 0.5 }}
              >
                Apply
              </button>
            </div>
          </div>

          {/* Selected Pages Panel */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "#111827" }}>Selected pages ({selCount})</h3>
              {selCount > 0 && (
                <button onClick={clearPages} style={{ background: "none", border: "none", color: "#7c3aed", fontSize: 13, cursor: "pointer", fontWeight: 500 }}>
                  Clear
                </button>
              )}
            </div>

            <div style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: "32px 24px", background: "white", textAlign: "center", minHeight: 180, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
              {selCount === 0 ? (
                <>
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 16 }}>
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="17 8 12 3 7 8"></polyline>
                    <line x1="12" y1="3" x2="12" y2="15"></line>
                  </svg>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#111827", marginBottom: 4 }}>No pages selected yet.</div>
                  <div style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.5 }}>Select pages from the preview or enter page numbers above.</div>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 32, fontWeight: 700, color: "#7c3aed", marginBottom: 8 }}>{selCount}</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>Pages selected</div>
                  <div style={{ fontSize: 13, color: "#6b7280", marginTop: 8, wordBreak: "break-all" }}>
                    {[...selectedPages].sort((a,b)=>a-b).join(", ")}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Split Action */}
          <button
            className="merge-submit-btn"
            style={{ width: "100%", padding: "16px", fontSize: 16, borderRadius: 12, background: selCount > 0 && !splitting ? "#7c3aed" : "#e5e7eb", color: selCount > 0 && !splitting ? "white" : "#9ca3af", justifyContent: "center", transition: "all 0.2s" }}
            onClick={handleSplit}
            disabled={selCount === 0 || splitting || loadingInfo}
          >
            {splitting ? (
              "Splitting..."
            ) : (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="2" x2="12" y2="22" strokeDasharray="4 4"></line></svg>
                Split PDF
              </>
            )}
          </button>
        </div>
      </div>

      {preview && (
        <PreviewPanel
          previewUrl={preview.url}
          fileName="split.pdf"
          fileSize={preview.size}
          pageCount={preview.pageCount}
          onClose={closePreview}
          onSplitAgain={splitAgain}
        />
      )}

      <Toast toasts={toasts} />
    </>
  );
}

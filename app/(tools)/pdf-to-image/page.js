"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";

/* ── Helpers ── */
function formatBytes(b) {
  if (b < 1024) return b + " B";
  if (b < 1048576) return (b / 1024).toFixed(1) + " KB";
  return (b / 1048576).toFixed(2) + " MB";
}

function parseRangeString(str, max) {
  const s = new Set();
  str.split(",").forEach((p) => {
    const t = p.trim();
    if (!t) return;
    if (t.includes("-")) {
      const [a, b] = t.split("-").map(Number);
      if (!isNaN(a) && !isNaN(b))
        for (let i = Math.max(1, a); i <= Math.min(max, b); i++) s.add(i);
    } else {
      const n = Number(t);
      if (!isNaN(n) && n >= 1 && n <= max) s.add(n);
    }
  });
  return s;
}

/* ── Toast ── */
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

/* ── Main page ── */
export default function PdfToImagePage() {
  const [pdfFile, setPdfFile]           = useState(null);
  const [pdfViewUrl, setPdfViewUrl]     = useState(null);
  const [pageCount, setPageCount]       = useState(0);
  
  // Settings
  const [format, setFormat]             = useState("png");
  const [quality, setQuality]           = useState(95); // For JPEG/WebP
  const [rangeMode, setRangeMode]       = useState("all"); // all, odd, even, custom
  const [rangeStr, setRangeStr]         = useState("");
  
  const [converting, setConverting]     = useState(false);
  const [progress, setProgress]         = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [draggingOver, setDraggingOver] = useState(false);
  const [toasts, setToasts]             = useState([]);
  const [engineReady, setEngineReady]   = useState(false);

  const fileInputRef = useRef(null);
  const pdfjsRef     = useRef(null);
  const toastId      = useRef(0);

  /* ── Load pdfjs-dist with local worker ── */
  useEffect(() => {
    import("pdfjs-dist")
      .then((mod) => {
        mod.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        pdfjsRef.current = mod;
        setEngineReady(true);
      })
      .catch((err) => {
        console.error("pdfjs load error:", err);
        addToast("PDF engine failed to load", "error", "❌");
      });
  }, []);

  const addToast = useCallback((msg, type = "info", icon = "ℹ️") => {
    const id = ++toastId.current;
    setToasts((p) => [...p, { id, msg, type, icon }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3800);
  }, []);

  /* ── File handling ── */
  const handleFile = useCallback(async (file) => {
    if (!file || (file.type !== "application/pdf" && !file.name.endsWith(".pdf"))) {
      addToast("Please upload a PDF file", "error", "❌"); return;
    }
    
    if (pdfViewUrl) URL.revokeObjectURL(pdfViewUrl);
    setPageCount(0); setProgress(0); setRangeMode("all"); setRangeStr("");

    const viewUrl = URL.createObjectURL(file);
    setPdfViewUrl(viewUrl);
    setPdfFile(file);

    try {
      const mod = pdfjsRef.current;
      if (mod) {
        const ab = await file.arrayBuffer();
        const pdf = await mod.getDocument({ data: ab }).promise;
        setPageCount(pdf.numPages);
        addToast(`Loaded ${pdf.numPages} page${pdf.numPages !== 1 ? "s" : ""}`, "info", "📄");
      }
    } catch (err) {
      console.error(err);
      addToast("Could not read PDF", "error", "❌");
    }
  }, [addToast, pdfViewUrl]);

  const clearFile = () => {
    if (pdfViewUrl) URL.revokeObjectURL(pdfViewUrl);
    setPdfFile(null); setPdfViewUrl(null); setPageCount(0);
    setProgress(0); setRangeMode("all"); setRangeStr("");
  };

  /* ── Drop zone ── */
  const onDrop = (e) => { e.preventDefault(); setDraggingOver(false); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); };
  const onDragOver = (e) => { e.preventDefault(); setDraggingOver(true); };
  const onDragLeave = (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDraggingOver(false); };

  /* ── Pages to convert ── */
  const getPages = () => {
    if (!pageCount) return [];
    if (rangeMode === "all") return Array.from({ length: pageCount }, (_, i) => i + 1);
    
    const pages = new Set();
    if (rangeMode === "odd") {
      for (let i = 1; i <= pageCount; i += 2) pages.add(i);
    } else if (rangeMode === "even") {
      for (let i = 2; i <= pageCount; i += 2) pages.add(i);
    } else if (rangeMode === "custom") {
      const p = parseRangeString(rangeStr, pageCount);
      p.forEach(n => pages.add(n));
    }
    return [...pages].sort((a, b) => a - b);
  };

  /* ── Convert ── */
  const handleConvert = async () => {
    const mod = pdfjsRef.current;
    if (!mod || !pdfFile) return;
    const pages = getPages();
    if (!pages.length) { addToast("No valid pages selected", "error", "⚠️"); return; }

    setConverting(true); setProgress(0);

    try {
      const ab = await pdfFile.arrayBuffer();
      const pdf = await mod.getDocument({ data: ab }).promise;
      const out = [];

      for (let i = 0; i < pages.length; i++) {
        const n = pages[i];
        setProgressLabel(`Rendering page ${n}…`);
        const page = await pdf.getPage(n);
        // Use 2x scale for better resolution
        const vp = page.getViewport({ scale: 2 });

        const canvas = document.createElement("canvas");
        canvas.width = vp.width;
        canvas.height = vp.height;
        const ctx = canvas.getContext("2d");
        await page.render({ canvasContext: ctx, viewport: vp }).promise;

        let mime = "image/png";
        if (format === "jpeg") mime = "image/jpeg";
        else if (format === "webp") mime = "image/webp";

        const blob = await new Promise((res) => canvas.toBlob(res, mime, quality / 100));
        out.push({ pageNum: n, blob });
        setProgress(Math.round(((i + 1) / pages.length) * 100));
      }

      // Download
      if (out.length === 1) {
        const url = URL.createObjectURL(out[0].blob);
        const a = document.createElement("a");
        a.href = url; a.download = `page-${out[0].pageNum}.${format}`;
        a.style.display = "none";
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      } else {
        setProgressLabel("Zipping files…");
        const { default: JSZip } = await import("jszip");
        const zip = new JSZip();
        out.forEach(({ pageNum, blob }) => zip.file(`page-${pageNum}.${format}`, blob));
        const zb = await zip.generateAsync({ type: "blob" });
        const url = URL.createObjectURL(zb);
        const a = document.createElement("a");
        a.href = url; a.download = `images.zip`;
        a.style.display = "none";
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      }

      addToast(`Downloaded ${out.length} image${out.length !== 1 ? "s" : ""}!`, "success", "✅");
    } catch (err) {
      console.error(err);
      addToast("Conversion failed", "error", "❌");
    } finally {
      setConverting(false);
      setProgressLabel("");
    }
  };

  const pagesToConvert = getPages();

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
            <span style={{ color: "#111827", fontWeight: 600 }}>PDF to Image</span>
          </div>

          <div style={{ textAlign: "center" }}>
            <h1 className="merge-title" style={{ fontSize: 28, marginBottom: 8 }}>PDF to Image</h1>
            <p className="merge-subtitle">Convert PDF pages to JPG, PNG or WebP images.</p>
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
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <circle cx="8.5" cy="8.5" r="1.5"></circle>
                    <polyline points="21 15 16 10 5 21"></polyline>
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
            <>
              {/* File Card */}
              <div style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "white" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div style={{ width: 40, height: 40, background: "#fee2e2", color: "#ef4444", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: "#111827", marginBottom: 2 }}>{pdfFile.name}</div>
                    <div style={{ fontSize: 13, color: "#6b7280" }}>{pageCount > 0 ? `${pageCount} pages • ` : ""}{formatBytes(pdfFile.size)}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <button onClick={clearFile} style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af" }} title="Remove file">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                  <button onClick={() => fileInputRef.current?.click()} style={{ border: "1px solid #7c3aed", background: "white", color: "#7c3aed", padding: "8px 16px", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
                    Replace PDF
                  </button>
                </div>
              </div>

              {/* Viewer */}
              <div style={{ height: "600px", border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden", background: "#f3f4f6" }}>
                {pdfViewUrl ? (
                  <iframe src={pdfViewUrl} style={{ width: "100%", height: "100%", border: "none" }} />
                ) : (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "#6b7280" }}>Loading PDF...</div>
                )}
              </div>
            </>
          )}
        </div>

        {/* RIGHT PANEL (FIXED WIDTH) */}
        <div className="responsive-panel-right">
          
          <div style={{ fontSize: 16, fontWeight: 700, color: "#111827" }}>Output settings</div>

          {/* Image Format */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>Image format</label>
            <div style={{ position: "relative" }}>
              <select 
                value={format} 
                onChange={e => setFormat(e.target.value)}
                style={{ width: "100%", padding: "12px 16px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 14, background: "white", outline: "none", appearance: "none", color: "#111827", fontWeight: 500 }}
              >
                <option value="png">PNG</option>
                <option value="jpeg">JPG</option>
                <option value="webp">WebP</option>
              </select>
              <div style={{ position: "absolute", right: 16, top: 12, pointerEvents: "none", color: "#9ca3af" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </div>
            </div>
          </div>

          {/* Page range */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>Page range</label>
            <div style={{ border: "1px solid #e5e7eb", borderRadius: 8, overflow: "hidden", background: "white" }}>
              {["all", "odd", "even", "custom"].map((mode, i) => (
                <div key={mode} style={{ borderTop: i === 0 ? "none" : "1px solid #e5e7eb" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", cursor: "pointer" }}>
                    <div style={{ width: 18, height: 18, borderRadius: "50%", border: rangeMode === mode ? "5px solid #7c3aed" : "2px solid #d1d5db", transition: "all 0.1s" }} />
                    <input 
                      type="radio" 
                      name="rangeMode" 
                      checked={rangeMode === mode} 
                      onChange={() => setRangeMode(mode)} 
                      style={{ display: "none" }} 
                    />
                    <span style={{ fontSize: 14, color: "#4b5563" }}>
                      {mode === "all" ? "All pages" : mode === "odd" ? "Odd pages" : mode === "even" ? "Even pages" : "Custom range"}
                    </span>
                  </label>
                  {mode === "custom" && rangeMode === "custom" && (
                    <div style={{ padding: "0 16px 16px 46px" }}>
                      <input 
                        type="text" 
                        value={rangeStr}
                        onChange={e => setRangeStr(e.target.value)}
                        placeholder="e.g. 1, 3, 5, 7-9" 
                        style={{ width: "100%", padding: "10px 12px", border: "1px solid #e5e7eb", borderRadius: 6, fontSize: 14, outline: "none", boxSizing: "border-box" }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Image quality */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>Image quality</label>
            <div style={{ position: "relative" }}>
              <select 
                value={quality} 
                onChange={e => setQuality(Number(e.target.value))}
                style={{ width: "100%", padding: "12px 16px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 14, background: "white", outline: "none", appearance: "none", color: "#4b5563" }}
              >
                <option value={95}>High (Best quality)</option>
                <option value={75}>Medium (Good quality)</option>
                <option value={50}>Low (Smaller file)</option>
              </select>
              <div style={{ position: "absolute", right: 16, top: 12, pointerEvents: "none", color: "#9ca3af" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, minHeight: 32 }} />

          {/* Progress / Submit */}
          {converting && (
            <div style={{ padding: 16, background: "#f9fafb", borderRadius: 8, border: "1px solid #e5e7eb", marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#4b5563", marginBottom: 8, fontWeight: 500 }}>
                <span>{progressLabel || "Converting..."}</span>
                <span>{progress}%</span>
              </div>
              <div style={{ height: 6, background: "#e5e7eb", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ height: "100%", background: "#7c3aed", width: `${progress}%`, transition: "width 0.2s" }} />
              </div>
            </div>
          )}

          <button
            className="merge-submit-btn"
            style={{ width: "100%", padding: "16px", fontSize: 16, borderRadius: 12, background: pagesToConvert.length > 0 && !converting && engineReady ? "#7c3aed" : "#e5e7eb", color: pagesToConvert.length > 0 && !converting && engineReady ? "white" : "#9ca3af", justifyContent: "center", transition: "all 0.2s" }}
            onClick={handleConvert}
            disabled={pagesToConvert.length === 0 || converting || !engineReady}
          >
            {converting ? (
              "Please wait..."
            ) : !engineReady ? (
              "Loading engine..."
            ) : (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                Convert to Images
              </>
            )}
          </button>
        </div>
      </div>
      <Toast toasts={toasts} />
    </>
  );
}

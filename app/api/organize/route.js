import { PDFDocument } from "pdf-lib";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const operations = formData.get("operations");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No PDF file provided." }, { status: 400 });
    }

    let ops;
    try {
      ops = JSON.parse(operations || "[]");
    } catch {
      return NextResponse.json({ error: "Invalid operations data." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    let srcDoc;
    try {
      srcDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    } catch {
      return NextResponse.json(
        { error: "Could not read the PDF. It may be corrupted or encrypted." },
        { status: 422 }
      );
    }

    const newDoc = await PDFDocument.create();
    const pageIndices = srcDoc.getPageIndices();

    for (const op of ops) {
      if (op.type === "add" && op.pageIndex !== undefined) {
        const idx = op.pageIndex;
        if (idx >= 0 && idx < pageIndices.length) {
          const [page] = await newDoc.copyPages(srcDoc, [pageIndices[idx]]);
          if (op.rotation !== undefined) {
            page.setRotation(op.rotation);
          }
          newDoc.addPage(page);
        }
      } else if (op.type === "addRange" && op.start !== undefined && op.end !== undefined) {
        const start = Math.max(0, op.start);
        const end = Math.min(pageIndices.length - 1, op.end);
        for (let i = start; i <= end; i++) {
          const [page] = await newDoc.copyPages(srcDoc, [pageIndices[i]]);
          newDoc.addPage(page);
        }
      }
    }

    if (ops.length === 0) {
      const copiedPages = await newDoc.copyPages(srcDoc, pageIndices);
      copiedPages.forEach((page) => newDoc.addPage(page));
    }

    const pdfBytes = await newDoc.save();

    return new Response(pdfBytes, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="organized.pdf"',
        "Content-Length": pdfBytes.byteLength.toString(),
      },
    });
  } catch (err) {
    console.error("[organize/route] Error:", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
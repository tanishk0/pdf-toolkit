import { PDFDocument } from "pdf-lib";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const pagesParam = formData.get("pages"); // e.g. "1,3,5,6"

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No PDF file provided." }, { status: 400 });
    }
    if (!pagesParam) {
      return NextResponse.json({ error: "No pages selected." }, { status: 400 });
    }

    // Parse page numbers (1-indexed, comma-separated)
    const selectedPages = pagesParam
      .split(",")
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !isNaN(n) && n > 0);

    if (!selectedPages.length) {
      return NextResponse.json({ error: "No valid page numbers provided." }, { status: 400 });
    }

    let srcDoc;
    try {
      const arrayBuffer = await file.arrayBuffer();
      srcDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    } catch {
      return NextResponse.json(
        { error: "Could not read the PDF. It may be corrupted or encrypted." },
        { status: 422 }
      );
    }

    const totalPages = srcDoc.getPageCount();

    // Filter out of range, deduplicate, sort
    const validIndices = [
      ...new Set(selectedPages.filter((p) => p >= 1 && p <= totalPages).map((p) => p - 1)),
    ].sort((a, b) => a - b);

    if (!validIndices.length) {
      return NextResponse.json(
        { error: `Selected pages are out of range. The PDF has ${totalPages} page(s).` },
        { status: 400 }
      );
    }

    const newDoc = await PDFDocument.create();
    const copiedPages = await newDoc.copyPages(srcDoc, validIndices);
    copiedPages.forEach((page) => newDoc.addPage(page));

    const pdfBytes = await newDoc.save();

    return new Response(pdfBytes, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="split.pdf"',
        "Content-Length": pdfBytes.byteLength.toString(),
      },
    });
  } catch (err) {
    console.error("[split/route] Error:", err);
    return NextResponse.json({ error: "Split failed unexpectedly." }, { status: 500 });
  }
}

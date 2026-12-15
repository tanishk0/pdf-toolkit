import { PDFDocument } from "pdf-lib";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const rotations = formData.get("rotations");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No PDF file provided." }, { status: 400 });
    }

    let rotationMap;
    try {
      rotationMap = JSON.parse(rotations || "{}");
    } catch {
      return NextResponse.json({ error: "Invalid rotation data." }, { status: 400 });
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

    const pageIndices = srcDoc.getPageIndices();
    const newDoc = await PDFDocument.create();

    for (let i = 0; i < pageIndices.length; i++) {
      const [page] = await newDoc.copyPages(srcDoc, [pageIndices[i]]);
      const rotation = rotationMap[i] || rotationMap[i.toString()] || 0;
      if (rotation !== 0) {
        page.setRotation({ type: "degrees", angle: rotation });
      }
      newDoc.addPage(page);
    }

    const pdfBytes = await newDoc.save();

    return new Response(pdfBytes, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="rotated.pdf"',
        "Content-Length": pdfBytes.byteLength.toString(),
      },
    });
  } catch (err) {
    console.error("[rotate/route] Error:", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
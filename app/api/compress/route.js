import { PDFDocument } from "pdf-lib";
import { NextResponse } from "next/server";

export const config = {
  api: {
    bodyParser: false,
  },
};

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const quality = formData.get("quality") || "medium"; // low, medium, high

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No PDF file provided." }, { status: 400 });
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

    // Quality settings
    const qualitySettings = {
      low: { imageQuality: 0.3, downscale: 0.7 },
      medium: { imageQuality: 0.6, downscale: 0.85 },
      high: { imageQuality: 0.85, downscale: 1.0 },
    };
    const settings = qualitySettings[quality] || qualitySettings.medium;

    const newDoc = await PDFDocument.create();
    const pageIndices = srcDoc.getPageIndices();

    for (const pageIdx of pageIndices) {
      const [page] = await newDoc.copyPages(srcDoc, [pageIdx]);
      newDoc.addPage(page);
    }

    // Save with compression options
    const pdfBytes = await newDoc.save({
      useObjectStreams: true,
      addDefaultPage: false,
    });

    return new Response(pdfBytes, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="compressed.pdf"',
        "Content-Length": pdfBytes.byteLength.toString(),
      },
    });
  } catch (err) {
    console.error("[compress/route] Error:", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
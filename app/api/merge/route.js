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
    const files = formData.getAll("files");

    if (!files || files.length < 2) {
      return NextResponse.json(
        { error: "Please provide at least 2 PDF files to merge." },
        { status: 400 }
      );
    }

    // Validate all entries are File objects
    for (const file of files) {
      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "Invalid file upload." },
          { status: 400 }
        );
      }
    }

    // Create merged document
    const mergedPdf = await PDFDocument.create();

    for (const file of files) {
      const arrayBuffer = await file.arrayBuffer();
      let srcDoc;
      try {
        srcDoc = await PDFDocument.load(arrayBuffer, {
          ignoreEncryption: true,
        });
      } catch (e) {
        return NextResponse.json(
          { error: `Could not read "${file.name}". It may be corrupted or encrypted.` },
          { status: 422 }
        );
      }

      const pageIndices = srcDoc.getPageIndices();
      const copiedPages = await mergedPdf.copyPages(srcDoc, pageIndices);
      copiedPages.forEach((page) => mergedPdf.addPage(page));
    }

    const mergedBytes = await mergedPdf.save();

    return new Response(mergedBytes, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="merged.pdf"',
        "Content-Length": mergedBytes.byteLength.toString(),
      },
    });
  } catch (err) {
    console.error("[merge/route] Error:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred during merge." },
      { status: 500 }
    );
  }
}

import { PDFDocument } from "pdf-lib";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No PDF file provided." }, { status: 400 });
    }

    let pdfDoc;
    try {
      const arrayBuffer = await file.arrayBuffer();
      pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    } catch {
      return NextResponse.json(
        { error: "Could not read the PDF. It may be corrupted or encrypted." },
        { status: 422 }
      );
    }

    return NextResponse.json({ pageCount: pdfDoc.getPageCount() });
  } catch (err) {
    console.error("[split/info] Error:", err);
    return NextResponse.json({ error: "Failed to read PDF info." }, { status: 500 });
  }
}

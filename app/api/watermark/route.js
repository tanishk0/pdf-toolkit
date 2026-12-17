import { PDFDocument, rgb, degrees } from "pdf-lib";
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
    const text = formData.get("text") || "CONFIDENTIAL";
    const opacity = parseFloat(formData.get("opacity") || "0.3");
    const rotation = parseFloat(formData.get("rotation") || "45");
    const fontSize = parseFloat(formData.get("fontSize") || "48");
    const position = formData.get("position") || "center";
    const color = formData.get("color") || "#808080";
    const pages = formData.get("pages") || "all";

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

    const pageCount = srcDoc.getPageCount();
    const pageIndices =
      pages === "all"
        ? Array.from({ length: pageCount }, (_, i) => i)
        : pages
            .split(",")
            .map((p) => parseInt(p.trim(), 10) - 1)
            .filter((p) => !isNaN(p) && p >= 0 && p < pageCount);

    const hex = color.replace("#", "");
    const r = parseInt(hex.substring(0, 2), 16) / 255;
    const g = parseInt(hex.substring(2, 4), 16) / 255;
    const b = parseInt(hex.substring(4, 6), 16) / 255;

    const helveticaFont = await srcDoc.embedFont("Helvetica");

    for (const idx of pageIndices) {
      const page = srcDoc.getPage(idx);
      const { width, height } = page.getSize();

      // Measure text width
      const textWidth = helveticaFont.widthOfTextAtSize(text, fontSize);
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

      page.drawText(text, {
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

    return new Response(pdfBytes, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="watermarked.pdf"',
        "Content-Length": pdfBytes.byteLength.toString(),
      },
    });
  } catch (err) {
    console.error("[watermark/route] Error:", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}

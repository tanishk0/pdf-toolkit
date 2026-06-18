import { PDFDocument, PageSizes } from "pdf-lib";
import { NextResponse } from "next/server";

const PAGE_SIZE_MAP = {
  a4: PageSizes.A4,           // [595.28, 841.89]
  letter: PageSizes.Letter,  // [612, 792]
  fit: null,                 // determined per image
};

export async function POST(request) {
  try {
    const formData = await request.formData();
    const files = formData.getAll("images");
    const pageSizeKey = (formData.get("pageSize") || "a4").toLowerCase();

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: "Please provide at least one image." },
        { status: 400 }
      );
    }

    const SUPPORTED = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif", "image/bmp"];

    const pdfDoc = await PDFDocument.create();

    for (const file of files) {
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "Invalid file upload." }, { status: 400 });
      }

      const mime = file.type.toLowerCase();
      if (!SUPPORTED.some((t) => mime.includes(t.split("/")[1]))) {
        return NextResponse.json(
          { error: `"${file.name}" is not a supported image type. Use JPG, PNG, or WebP.` },
          { status: 422 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);

      let embeddedImage;
      try {
        if (mime.includes("png")) {
          embeddedImage = await pdfDoc.embedPng(bytes);
        } else {
          // jpeg / jpg / webp / bmp / gif → try jpeg embed (works for most)
          embeddedImage = await pdfDoc.embedJpg(bytes);
        }
      } catch {
        // fallback: try the other encoder
        try {
          embeddedImage = await pdfDoc.embedPng(bytes);
        } catch {
          return NextResponse.json(
            { error: `Could not embed "${file.name}". Try converting it to JPG or PNG first.` },
            { status: 422 }
          );
        }
      }

      const imgWidth = embeddedImage.width;
      const imgHeight = embeddedImage.height;

      let pageWidth, pageHeight;

      if (pageSizeKey === "fit") {
        // Page exactly matches image dimensions (in points, 1px ≈ 0.75pt but we keep 1:1)
        pageWidth = imgWidth;
        pageHeight = imgHeight;
      } else {
        const size = PAGE_SIZE_MAP[pageSizeKey] ?? PAGE_SIZE_MAP.a4;
        [pageWidth, pageHeight] = size;
      }

      const page = pdfDoc.addPage([pageWidth, pageHeight]);

      // Scale image to fit within page with 20pt padding, preserve aspect ratio
      const padding = pageSizeKey === "fit" ? 0 : 20;
      const maxW = pageWidth - padding * 2;
      const maxH = pageHeight - padding * 2;
      const scale = Math.min(maxW / imgWidth, maxH / imgHeight, 1);
      const drawW = imgWidth * scale;
      const drawH = imgHeight * scale;

      // Center on page
      const x = (pageWidth - drawW) / 2;
      const y = (pageHeight - drawH) / 2;

      page.drawImage(embeddedImage, { x, y, width: drawW, height: drawH });
    }

    const pdfBytes = await pdfDoc.save();

    return new Response(pdfBytes, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="images.pdf"',
        "Content-Length": pdfBytes.byteLength.toString(),
      },
    });
  } catch (err) {
    console.error("[img-to-pdf/route] Error:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred during conversion." },
      { status: 500 }
    );
  }
}

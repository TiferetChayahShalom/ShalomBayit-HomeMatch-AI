import { NextResponse } from "next/server";
import "pdf-parse/worker";
import { PDFParse } from "pdf-parse";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let parser: PDFParse | null = null;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No PDF file received." },
        { status: 400 }
      );
    }

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      return NextResponse.json(
        { error: "Please upload a PDF file." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    if (
      buffer.length < 5 ||
      buffer.subarray(0, 5).toString() !== "%PDF-"
    ) {
      return NextResponse.json(
        { error: "The uploaded file is not a valid PDF." },
        { status: 400 }
      );
    }

    parser = new PDFParse({ data: buffer });

    const result = await parser.getText();

    if (!result.text || !result.text.trim()) {
      return NextResponse.json(
        { error: "No readable text found in this PDF." },
        { status: 422 }
      );
    }

    return NextResponse.json({
      text: result.text,
    });

  } catch (error) {
    console.error("PDF preview error:", error);

    return NextResponse.json(
      { error: "Unable to read this PDF file. Please check the PDF format." },
      { status: 500 }
    );

  } finally {
    if (parser) {
      await parser.destroy();
    }
  }
}
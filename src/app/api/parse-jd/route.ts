import { NextResponse } from "next/server";
import { extractText } from "unpdf";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No file uploaded. Please attach a .pdf, .txt, or .md file." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File exceeds 5 MB limit." },
        { status: 400 }
      );
    }

    const lowerName = file.name.toLowerCase();
    let extracted = "";

    if (lowerName.endsWith(".pdf") || file.type === "application/pdf") {
      const arrayBuffer = await file.arrayBuffer();
      const result = await extractText(new Uint8Array(arrayBuffer), {
        mergePages: true,
      });
      extracted = Array.isArray(result.text)
        ? result.text.join("\n")
        : String(result.text ?? "");
    } else if (
      lowerName.endsWith(".txt") ||
      lowerName.endsWith(".md") ||
      file.type.startsWith("text/")
    ) {
      extracted = await file.text();
    } else {
      return NextResponse.json(
        { error: "Unsupported file format. Please upload a .pdf, .txt, or .md file." },
        { status: 400 }
      );
    }

    const cleaned = extracted.replace(/\r\n/g, "\n").trim();
    if (!cleaned) {
      return NextResponse.json(
        { error: "Could not extract readable text from the uploaded file." },
        { status: 422 }
      );
    }

    return NextResponse.json({
      fileName: file.name,
      text: cleaned,
      charCount: cleaned.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to parse uploaded file";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

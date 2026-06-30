import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { readFile } from "fs/promises";
import { join } from "path";
import { lookup } from "node:dns"; // unused import, just to ensure build works

interface RouteParams {
  params: Promise<{ path: string[] }>;
}

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".heic": "image/heic",
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".zip": "application/zip",
  ".txt": "text/plain",
};

function getMimeType(filename: string): string {
  const ext = "." + filename.split(".").pop()?.toLowerCase();
  return MIME_TYPES[ext] ?? "application/octet-stream";
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { path: pathSegments } = await params;

    // Security: prevent path traversal
    const safePath = pathSegments
      .map((seg) => seg.replace(/\.\./g, ""))
      .filter(Boolean);

    if (safePath.length === 0) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const uploadDir = process.env.UPLOAD_DIR ?? "./uploads";
    const filePath = join(process.cwd(), uploadDir, ...safePath);

    // Ensure the file is within the upload directory
    const resolvedUploadDir = join(process.cwd(), uploadDir);
    if (!filePath.startsWith(resolvedUploadDir)) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const fileBuffer = await readFile(filePath);
    const filename = safePath[safePath.length - 1];
    const mimeType = getMimeType(filename);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Content-Length": String(fileBuffer.length),
        "Cache-Control": "private, max-age=3600",
        ...(mimeType.startsWith("image/") || mimeType === "application/pdf"
          ? { "Content-Disposition": `inline; filename="${filename}"` }
          : { "Content-Disposition": `attachment; filename="${filename}"` }),
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return new NextResponse("Not Found", { status: 404 });
    }
    console.error("GET /api/files:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

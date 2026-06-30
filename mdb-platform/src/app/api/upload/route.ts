import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { writeFile, mkdir } from "fs/promises";
import { join, extname } from "path";
import { v4 as uuidv4 } from "uuid";
import { prisma } from "@/lib/db/prisma";

const ALLOWED_TYPES = new Set([
  "image/jpeg", "image/png", "image/webp", "image/heic", "image/gif",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/zip", "application/x-zip-compressed",
  "text/plain",
  "application/octet-stream",
]);

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const type = formData.get("type") as string | null; // "photo" | "attachment"
    const entityId = formData.get("entityId") as string | null;
    const entityType = formData.get("entityType") as string | null;

    if (!file) {
      return NextResponse.json({ success: false, error: "Geen bestand ontvangen" }, { status: 400 });
    }

    const maxMb = parseInt(process.env.MAX_FILE_SIZE_MB ?? "25");
    if (file.size > maxMb * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: `Bestand te groot. Maximaal ${maxMb}MB toegestaan.` },
        { status: 413 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type) && !file.name.match(/\.(dwg|dxf|svg)$/i)) {
      return NextResponse.json(
        { success: false, error: "Bestandstype niet toegestaan" },
        { status: 415 }
      );
    }

    const uploadDir = process.env.UPLOAD_DIR ?? "./uploads";
    const subDir = type === "photo" ? "photos" : "attachments";
    const dir = join(process.cwd(), uploadDir, subDir);
    await mkdir(dir, { recursive: true });

    const ext = extname(file.name) || ".bin";
    const filename = `${uuidv4()}${ext}`;
    const relativePath = `${subDir}/${filename}`;
    const absolutePath = join(dir, filename);

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(absolutePath, buffer);

    // Save to DB
    if (type === "photo" && entityId && entityType === "WorkOrder") {
      await prisma.photo.create({
        data: {
          workOrderId: entityId,
          filename,
          originalName: file.name,
          path: relativePath,
          sortOrder: 0,
        },
      });
    } else if (type === "attachment" && entityId) {
      await prisma.attachment.create({
        data: {
          filename,
          originalName: file.name,
          mimeType: file.type,
          size: file.size,
          path: relativePath,
          uploadedById: session.user.id,
          ...(entityType === "WorkOrder" ? { workOrderId: entityId } : {}),
          ...(entityType === "PackingSlip" ? { packingSlipId: entityId } : {}),
          ...(entityType === "ExpenseClaim" ? { expenseClaimId: entityId } : {}),
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        filename,
        originalName: file.name,
        path: relativePath,
        url: `/api/files/${relativePath}`,
        size: file.size,
        mimeType: file.type,
      },
    });
  } catch (error) {
    console.error("POST /api/upload:", error);
    return NextResponse.json({ success: false, error: "Upload mislukt" }, { status: 500 });
  }
}

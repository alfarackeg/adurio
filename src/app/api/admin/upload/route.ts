import { NextResponse } from "next/server";
import sharp from "sharp";
import { put } from "@vercel/blob";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getSession } from "@/lib/auth";

const MAX_IMAGE = 15 * 1024 * 1024;
const MAX_VIDEO = 60 * 1024 * 1024;

async function store(name: string, data: Buffer, contentType: string) {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`uploads/${name}`, data, { access: "public", contentType, addRandomSuffix: false });
    return blob.url;
  }
  if (process.env.VERCEL) throw new Error("Uploads need Vercel Blob: connect a Blob store to the project.");
  // Local development: save under /public/uploads.
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), data);
  return `/uploads/${name}`;
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.mustChangePassword) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const fd = await req.formData();
  const file = fd.get("file");
  const kind = String(fd.get("kind") || "image");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });
  const id = randomUUID().slice(0, 12);
  const buf = Buffer.from(await file.arrayBuffer());

  try {
    if (kind === "video") {
      if (!/^video\/(mp4|webm)$/.test(file.type)) return NextResponse.json({ error: "MP4 or WebM only" }, { status: 400 });
      if (buf.length > MAX_VIDEO) return NextResponse.json({ error: "Video is larger than 60 MB" }, { status: 400 });
      const ext = file.type === "video/webm" ? "webm" : "mp4";
      return NextResponse.json({ url: await store(`video-${id}.${ext}`, buf, file.type) });
    }

    if (buf.length > MAX_IMAGE) return NextResponse.json({ error: "Image is larger than 15 MB" }, { status: 400 });

    // SVG logos are stored as-is after a basic safety check.
    if (file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")) {
      const text = buf.toString("utf8");
      if (/<script|\son\w+\s*=|javascript:|<foreignObject/i.test(text)) return NextResponse.json({ error: "SVG contains scripts" }, { status: 400 });
      return NextResponse.json({ url: await store(`logo-${id}.svg`, buf, "image/svg+xml") });
    }

    const img = sharp(buf, { failOn: "none" }).rotate();
    const meta = await img.metadata();
    if (!meta.width) return NextResponse.json({ error: "Not an image" }, { status: 400 });
    const out = await img.resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 82, alphaQuality: 90 }).toBuffer({ resolveWithObject: true });
    const blurBuf = await sharp(buf).rotate().resize(16, 16, { fit: "inside" }).webp({ quality: 40 }).toBuffer();
    const url = await store(`img-${id}.webp`, out.data, "image/webp");
    return NextResponse.json({ url, width: out.info.width, height: out.info.height, blur: `data:image/webp;base64,${blurBuf.toString("base64")}` });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || "Upload failed." }, { status: 500 });
  }
}

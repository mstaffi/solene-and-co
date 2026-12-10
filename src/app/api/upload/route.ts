import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { MEDIA_BUCKET, check, db } from "@/lib/db";

const TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

function sniffImageType(bytes: Uint8Array) {
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.slice(start, end));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && ascii(1, 4) === "PNG") return "image/png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  return null;
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to upload photos." }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file received." }, { status: 400 });
  if (file.size > 4_000_000) return NextResponse.json({ error: "Images must be under 4 MB." }, { status: 400 });

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniffImageType(bytes);
  if (!type) return NextResponse.json({ error: "Please upload a JPG, PNG, or WebP image." }, { status: 400 });

  const name = `${crypto.randomUUID()}${TYPES[type]}`;
  try {
    check(await db().storage.from(MEDIA_BUCKET).upload(name, bytes, { contentType: type }));
    check(await db().from("media").insert({ profile_id: user.id, storage_path: name, content_type: type }));
  } catch (error) {
    console.error("Upload failed", error);
    return NextResponse.json({ error: "We could not store that photo. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ url: `/media/${name}` });
}

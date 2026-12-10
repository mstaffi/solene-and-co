import { MEDIA_BUCKET, db } from "@/lib/db";

export async function GET(_request: Request, { params }: RouteContext<"/media/[file]">) {
  const { file } = await params;
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(file)) {
    return new Response("Not found", { status: 404 });
  }
  const { data, error } = await db().storage.from(MEDIA_BUCKET).download(file);
  if (error || !data) return new Response("Not found", { status: 404 });
  return new Response(data, {
    headers: {
      "Content-Type": data.type || "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

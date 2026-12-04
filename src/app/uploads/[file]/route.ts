import { readFile } from "node:fs/promises";
import path from "node:path";
import { uploadsDir } from "@/lib/db";

/** Photos uploaded in the admin area. Names are random and never reused. */
export async function GET(_request: Request, { params }: RouteContext<"/uploads/[file]">) {
  const { file } = await params;
  if (!/^[a-f0-9]{24}\.webp$/.test(file)) return new Response("Not found", { status: 404 });
  try {
    const photo = await readFile(path.join(/* turbopackIgnore: true */ uploadsDir, file));
    return new Response(new Uint8Array(photo), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

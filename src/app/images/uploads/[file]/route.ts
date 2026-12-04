import { readFile } from "node:fs/promises";
import path from "node:path";
import { imageUploadsDir, uploadedName } from "@/lib/images";

/**
 * Photos in public/images/uploads are normally sent straight from the public
 * folder. A photo uploaded after the website was last built is not known to
 * that folder yet, so it is sent from here instead.
 */
export async function GET(_request: Request, { params }: RouteContext<"/images/uploads/[file]">) {
  const { file } = await params;
  if (!uploadedName.test(file)) return new Response("Not found", { status: 404 });
  try {
    const photo = await readFile(path.join(/* turbopackIgnore: true */ imageUploadsDir, file));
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

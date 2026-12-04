import { readFile } from "node:fs/promises";
import path from "node:path";
import { imageUploadsDir, readFromGithub, uploadedName } from "@/lib/images";

/**
 * Photos in public/images/uploads are normally sent straight from the public
 * folder. A photo added after the website was last built is not in that folder
 * yet, so it is sent from here: from this computer's folder, or from GitHub.
 */
export async function GET(_request: Request, { params }: RouteContext<"/images/uploads/[file]">) {
  const { file } = await params;
  if (!uploadedName.test(file)) return new Response("Not found", { status: 404 });
  const photo =
    (await readFile(path.join(/* turbopackIgnore: true */ imageUploadsDir, file)).catch(
      () => null,
    )) ?? (await readFromGithub(file).catch(() => null));
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(photo), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

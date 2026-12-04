import { randomBytes } from "node:crypto";
import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getAdmin } from "@/lib/auth";
import { ensureImageUploadsDir } from "@/lib/images";
import { allow, record } from "@/lib/security";

const MAX_BYTES = 15 * 1024 * 1024;
const MAX_FILES = 3000;
const fail = (error: string, status: number) => Response.json({ error }, { status });

function sameSite(request: Request) {
  try {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    return !!host && new URL(request.headers.get("origin") ?? "").host === host;
  } catch {
    return false;
  }
}

/** Looks at the file's first bytes, not its name: JPG, PNG or WebP only. */
function isPhoto(b: Buffer) {
  return (
    b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ||
    b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ||
    (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP")
  );
}

export async function POST(request: Request) {
  // Only our own pages may use this, and only while logged in.
  if (!sameSite(request)) return fail("Not allowed.", 403);
  const admin = await getAdmin();
  if (!admin) return fail("Please log in again.", 401);
  if (!allow("upload", String(admin.id), 300, 60 * 60))
    return fail("Too many uploads. Please try again later.", 429);

  const length = Number(request.headers.get("content-length"));
  if (!length) return fail("No photo was received.", 400);
  if (length > MAX_BYTES) return fail("The photo is larger than 15 MB.", 413);
  let folder: string;
  try {
    folder = ensureImageUploadsDir();
  } catch {
    return fail("Photos cannot be saved on this server.", 507);
  }
  if ((await readdir(folder)).length >= MAX_FILES)
    return fail("The photo storage is full.", 507);

  const input = Buffer.from(await request.arrayBuffer());
  if (!isPhoto(input)) return fail("Use a JPG, PNG or WebP photo.", 415);
  try {
    // Re-encoding fixes rotation, shrinks it, and removes hidden data such as GPS location.
    const photo = await sharp(input, { limitInputPixels: 60_000_000 })
      .rotate()
      .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();
    const name = `${randomBytes(12).toString("hex")}.webp`;
    await writeFile(path.join(/* turbopackIgnore: true */ folder, name), photo);
    await record(admin.username, "Uploaded a photo");
    return Response.json({ src: `/images/uploads/${name}` });
  } catch {
    return fail("This file could not be read as a photo.", 400);
  }
}

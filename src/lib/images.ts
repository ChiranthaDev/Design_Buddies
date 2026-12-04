import { mkdirSync } from "node:fs";
import path from "node:path";

/**
 * Photos uploaded in the admin are saved inside the project, in
 * public/images/uploads, so they are pushed to GitHub with the rest of the
 * website. They show at /images/uploads/<name>.webp.
 */
export const imageUploadsDir =
  process.env.IMAGES_DIR ??
  path.join(/* turbopackIgnore: true */ process.cwd(), "public", "images", "uploads");

export const uploadedName = /^[a-f0-9]{24}\.webp$/;

export function ensureImageUploadsDir() {
  mkdirSync(imageUploadsDir, { recursive: true });
  return imageUploadsDir;
}

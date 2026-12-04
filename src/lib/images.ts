import { mkdirSync } from "node:fs";
import path from "node:path";

/**
 * Photos uploaded in the admin are kept in the GitHub repository, in
 * public/images/uploads, and show at /images/uploads/<name>.webp.
 * - On your computer they are saved straight into that folder (push to publish).
 * - On Vercel they are sent to GitHub with GITHUB_TOKEN, and Vercel then
 *   republishes the website with them.
 */
export const imageUploadsDir =
  process.env.IMAGES_DIR ??
  path.join(/* turbopackIgnore: true */ process.cwd(), "public", "images", "uploads");

export const uploadedName = /^[a-f0-9]{24}\.webp$/;

export function ensureImageUploadsDir() {
  mkdirSync(imageUploadsDir, { recursive: true });
  return imageUploadsDir;
}

const repo = process.env.GITHUB_REPO ?? "ChiranthaDev/Design_Buddies";
const branch = process.env.GITHUB_BRANCH ?? "main";
const api = process.env.GITHUB_API_URL ?? "https://api.github.com";
const raw = process.env.GITHUB_RAW_URL ?? "https://raw.githubusercontent.com";
const token = process.env.GITHUB_TOKEN ?? "";

/** Uploads go to GitHub when a token is set (always the case on the live site). */
export const savesToGithub = !!token;

/** Adds the photo to the repository as a new commit. Throws if GitHub refuses. */
export async function saveToGithub(name: string, photo: Buffer) {
  const author = {
    name: process.env.GITHUB_AUTHOR_NAME ?? "ChiranthaDev",
    email: process.env.GITHUB_AUTHOR_EMAIL ?? "118511761+ChiranthaDev@users.noreply.github.com",
  };
  const response = await fetch(`${api}/repos/${repo}/contents/public/images/uploads/${name}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "design-buddies-website",
    },
    body: JSON.stringify({
      message: "Add photo uploaded in the admin",
      content: photo.toString("base64"),
      branch,
      author,
      committer: author,
    }),
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 300);
    throw new Error(`GitHub refused the photo (${response.status}): ${detail}`);
  }
}

/** A photo that is in GitHub but not yet in this copy of the website. */
export async function readFromGithub(name: string): Promise<ArrayBuffer | null> {
  const response = await fetch(`${raw}/${repo}/${branch}/public/images/uploads/${name}`, {
    headers: { "User-Agent": "design-buddies-website" },
  });
  return response.ok ? response.arrayBuffer() : null;
}

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");
const outputDir = process.env.OUTPUT_DIR ?? "/output";
const destination = join(outputDir, "POSTS.json");

if (!existsSync(source)) {
  throw new Error("POSTS.json is missing beside main.ts");
}

const parsed: unknown = JSON.parse(readFileSync(source, "utf8"));
if (
  typeof parsed !== "object" ||
  parsed === null ||
  !("posts" in parsed) ||
  !Array.isArray(parsed.posts) ||
  parsed.posts.length < 1 ||
  parsed.posts.length > 4 ||
  parsed.posts.some((post) => typeof post !== "string")
) {
  throw new Error("POSTS.json must contain one to four post URLs");
}

const postPattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
if (parsed.posts.some((post) => !postPattern.test(post))) {
  throw new Error("Every POSTS.json entry must be an x.com status URL");
}
if (new Set(parsed.posts).size !== parsed.posts.length) {
  throw new Error("POSTS.json must not repeat a post URL");
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, destination);
console.log(`Copied ${parsed.posts.length} Boost-X post URLs to ${destination}`);

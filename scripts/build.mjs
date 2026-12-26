import { cp, mkdir, readdir, readFile, rm, stat } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
const required = [
  "index.html",
  "styles.css",
  "app.js",
  "jorka-hero.jpg",
  "favicon.png",
  "apple-touch-icon.png",
  "og.jpg",
  "package.json"
];
const staticFiles = [
  "index.html",
  "styles.css",
  "app.js",
  "jorka-hero.jpg",
  "favicon.png",
  "apple-touch-icon.png",
  "og.jpg"
];

const banned = ["bammy", "whammy", "christmas day", "repair list"];
const textExt = new Set([".html", ".css", ".js", ".mjs", ".json", ".md", ".txt", ".svg"]);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "dist") continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(path)));
    else files.push(path);
  }
  return files;
}

for (const name of required) {
  await stat(join(root, name));
}

const files = await walk(root);
const videos = files.filter((file) => [".mp4", ".mov", ".webm", ".m4v"].includes(extname(file).toLowerCase()));
if (videos.length) {
  throw new Error("Video files must not ship with this page: " + videos.join(", "));
}

for (const file of files) {
  if (!textExt.has(extname(file).toLowerCase())) continue;
  if (file.endsWith("/scripts/build.mjs")) continue;
  const text = (await readFile(file, "utf8")).toLowerCase();
  for (const phrase of banned) {
    if (text.includes(phrase)) {
      throw new Error(`Banned phrase "${phrase}" found in ${file}`);
    }
  }
}

const html = await readFile(join(root, "index.html"), "utf8");
const mustHave = [
  "VIP GOLDEN JORKA WINNER • MERRY CHRISTMAS",
  "Congratulations, Mim!",
  "$500.00",
  "VIP Auto Service &amp; Care",
  "Juanita Firs 76",
  "13701 100th Ave NE, Kirkland, WA 98034",
  "tel:+14258212345",
  "google.com/maps/dir/",
  "VIP car care on me",
  "No expiration"
];

for (const snippet of mustHave) {
  if (!html.includes(snippet)) {
    throw new Error("Missing required page copy: " + snippet);
  }
}

if (html.includes("<video") || html.includes(".mp4")) {
  throw new Error("The reveal page must not include a video.");
}

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
for (const name of staticFiles) {
  await cp(join(root, name), join(dist, name));
}

console.log("Build checks passed. Static reveal page is ready in dist/.");

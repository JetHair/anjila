import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];

function checkImage(filePath, val) {
  if (!val || typeof val !== "string") return;
  const trimmed = val.trim();
  if (!trimmed) return;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return;
  const rel = trimmed.startsWith("/images/")
    ? trimmed
    : `/images/portfolio/${trimmed}`;
  const diskPath = path.join(root, "public", rel);
  if (!fs.existsSync(diskPath)) {
    errors.push(`Missing image asset referenced in ${filePath}: ${rel}`);
  }
}

function readJson(filePath) {
  if (!fs.existsSync(filePath)) {
    errors.push(`Missing required file: ${filePath}`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch (err) {
    errors.push(`Invalid JSON in ${filePath}: ${err.message}`);
    return null;
  }
}

for (const col of ["projects", "artworks"]) {
  const dir = path.join(root, "src", "content", col);
  if (!fs.existsSync(dir)) {
    errors.push(`Missing content directory: ${dir}`);
    continue;
  }
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
  if (files.length === 0) {
    errors.push(`No JSON entries found in ${dir}`);
  }
  for (const file of files) {
    const full = path.join(dir, file);
    const data = readJson(full);
    if (!data) continue;
    if (!data.title || typeof data.title !== "string") {
      errors.push(`Missing title in ${full}`);
    }
    if (
      data.year !== undefined &&
      data.year !== null &&
      data.year !== "" &&
      !Number.isInteger(Number(data.year))
    ) {
      errors.push(`Invalid year in ${full}`);
    }
    checkImage(full, data.coverImage);
    checkImage(full, data.image);
    for (const sec of data.contentSections ?? []) {
      checkImage(full, sec.image);
    }
  }
}

const siteFile = path.join(root, "src", "content", "settings", "site.json");
const site = readJson(siteFile);
if (site && (!site.siteTitle || typeof site.siteTitle !== "string")) {
  errors.push(`Missing siteTitle in ${siteFile}`);
}

const homepageFile = path.join(
  root,
  "src",
  "content",
  "settings",
  "homepage.json",
);
const homepage = readJson(homepageFile);
if (homepage) {
  if (!homepage.title || typeof homepage.title !== "string") {
    errors.push(`Missing title in ${homepageFile}`);
  }
  checkImage(homepageFile, homepage.backgroundImage);
}

const aboutFile = path.join(root, "src", "content", "settings", "about.json");
const about = readJson(aboutFile);
if (about) {
  checkImage(aboutFile, about.portraitImage);
}

if (errors.length > 0) {
  console.error(
    "Content verification failed:\n" + errors.map((e) => ` - ${e}`).join("\n"),
  );
  process.exit(1);
}

console.log("Content & asset verification passed!");

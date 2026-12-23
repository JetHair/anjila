import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];

function checkImage(filePath, val) {
  if (!val || typeof val !== 'string') return;
  const trimmed = val.trim();
  if (!trimmed) return;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return;
  const rel = trimmed.startsWith('/images/')
    ? trimmed
    : `/images/portfolio/${trimmed}`;
  const diskPath = path.join(root, 'public', rel);
  if (!fs.existsSync(diskPath)) {
    errors.push(`Missing image asset referenced in ${filePath}: ${rel}`);
  }
}

for (const col of ['projects', 'artworks']) {
  const dir = path.join(root, 'src', 'content', col);
  if (!fs.existsSync(dir)) {
    errors.push(`Missing content directory: ${dir}`);
    continue;
  }
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  if (files.length === 0) {
    errors.push(`No JSON entries found in ${dir}`);
  }
  for (const file of files) {
    const full = path.join(dir, file);
    const data = JSON.parse(fs.readFileSync(full, 'utf-8'));
    if (!data.title || typeof data.title !== 'string') {
      errors.push(`Missing title in ${full}`);
    }
    if (!Number.isInteger(data.year)) {
      errors.push(`Invalid year in ${full}`);
    }
    checkImage(full, data.coverImage);
    checkImage(full, data.image);
    for (const sec of data.contentSections ?? []) {
      checkImage(full, sec.image);
    }
  }
}

const settingsFile = path.join(root, 'src', 'content', 'settings', 'site.json');
if (!fs.existsSync(settingsFile)) {
  errors.push(`Missing settings file: ${settingsFile}`);
} else {
  const settings = JSON.parse(fs.readFileSync(settingsFile, 'utf-8'));
  if (!settings.siteTitle || typeof settings.siteTitle !== 'string') {
    errors.push(`Missing siteTitle in ${settingsFile}`);
  }
  if (!settings.hero?.title) {
    errors.push(`Missing hero.title in ${settingsFile}`);
  }
  checkImage(settingsFile, settings.hero?.backgroundImage);
  checkImage(settingsFile, settings.about?.portraitImage);
  for (const link of settings.links ?? []) {
    if (!link.label || !link.url) {
      errors.push(`Invalid link entry in ${settingsFile}: ${JSON.stringify(link)}`);
    }
  }
}

if (errors.length > 0) {
  console.error(
    'Content verification failed:\n' + errors.map((e) => ` - ${e}`).join('\n'),
  );
  process.exit(1);
}

console.log('Content & asset verification passed!');

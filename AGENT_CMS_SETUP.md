# Agent Instructions: Git-Backed CMS & GitHub Repository Website Publishing

Use this guide as an exact execution specification for adding a **Git-backed GUI CMS (Sveltia CMS)**, **Astro Content Collections**, **automated verification**, and **GitHub Pages publishing on a project repository website** (`https://<OWNER>.github.io/<REPO>/`, **not** the root `<OWNER>.github.io` domain).

> **Scope:** These instructions assume the Astro website UI/pages already exist. Follow every step below in order—do not redesign or invent website pages.

---

## 0. Required Inputs Before Starting

Collect or confirm these placeholders before running commands:
- `<OWNER>`: GitHub username or organization (check with `gh auth status`).
- `<REPO>`: Project repository name (e.g., `my-site`). **Do not** name it `<OWNER>.github.io`.
- `<BRANCH>`: Default branch name (`main`).
- `<COLLECTIONS>`: The content types to manage in the GUI (for example, `projects` and `artworks`) and their exact fields.

---

## 1. Configure Astro for a Repository Website Subpath

Because a GitHub project repository website is served at `https://<OWNER>.github.io/<REPO>/` instead of `/`, **all** internal routes and static asset paths must respect `BASE_URL`.

### 1.1 Update `astro.config.mjs`
Set `site` to the GitHub Pages origin and `base` to `/<REPO>`:

```js
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://<OWNER>.github.io',
  base: '/<REPO>',
  output: 'static',
  build: {
    format: 'directory',
  },
});
```

### 1.2 Add a `withBase` Path Helper
In a shared utility (e.g., `src/data/site.ts`), add:

```ts
export function withBase(path: string): string {
  if (!path) return path;
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('mailto:') ||
    path.startsWith('data:') ||
    path.startsWith('#')
  ) {
    return path;
  }
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (base && (clean === base || clean.startsWith(`${base}/`))) return clean;
  return `${base}${clean}`;
}
```

### 1.3 Apply `withBase(...)` Across All Pages & Components
- Wrap every internal `<a href="...">` and `<img src="...">` (including `/images/...` and `/admin/`) with `withBase(...)`.
- In data loaders, resolve uploaded local image paths and optional external URLs using `withBase(...)`:

```ts
function resolveMedia(uploaded?: string | null, externalUrl?: string | null): string {
  const ext = externalUrl?.trim();
  if (ext) return withBase(ext);
  const up = uploaded?.trim();
  if (!up) return '';
  if (up.startsWith('http://') || up.startsWith('https://')) return up;
  if (up.startsWith('/')) return withBase(up);
  return withBase(`/images/portfolio/${up}`);
}
```

---

## 2. Migrate Data to Astro 5 Content Collections

Store editable entries as individual `.json` files so both Astro's build and the Git-backed CMS read/write the exact same files.

### 2.1 Create `src/content.config.ts`
Define each collection with Astro 5's `glob` loader and Zod validation:

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const sectionSchema = z.object({
  heading: z.string().optional(),
  text: z.string().optional(),
  image: z.string().nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  layout: z.enum(['full-width', 'text-left', 'text-right']).default('full-width'),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(''),
    year: z.number().int(),
    tags: z.array(z.string()).default([]),
    coverImage: z.string().nullable().optional(),
    coverImageUrl: z.string().nullable().optional(),
    contentSections: z.array(sectionSchema).default([]),
  }),
});

const artworks = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/artworks' }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(''),
    year: z.number().int(),
    tags: z.array(z.string()).default([]),
    image: z.string().nullable().optional(),
    imageUrl: z.string().nullable().optional(),
  }),
});

export const collections = { projects, artworks };
```

### 2.2 Populate Content JSON Files
- Save each item as `src/content/<collection>/<slug>.json`.
- Store local uploaded images under `public/images/portfolio/...` and reference them cleanly (e.g., `"/images/portfolio/<slug>/<file>.jpg"`).
- Update page queries and `getStaticPaths()` to load via `getCollection('projects')` and `getCollection('artworks')` from `astro:content`.

---

## 3. Set Up Sveltia CMS (Subpath-Safe Git GUI)

> **Why Sveltia CMS:** Unlike CMS tools that require an OAuth server or hardcode root paths, **Sveltia CMS** works statically at `https://<OWNER>.github.io/<REPO>/admin/` with zero backend servers, supports drag-and-drop image uploads into Git, and allows direct login via a GitHub Personal Access Token (PAT).

### 3.1 Create `public/admin/index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>Portfolio CMS</title>
  </head>
  <body>
    <script src="https://unpkg.com/@sveltia/cms/dist/sveltia-cms.js"></script>
  </body>
</html>
```

### 3.2 Create `public/admin/config.yml`
Replace `<OWNER>` and `<REPO>` with your target GitHub repository:

```yaml
backend:
  name: github
  repo: <OWNER>/<REPO>
  branch: main

media_folder: "public/images/portfolio"
public_folder: "/images/portfolio"

collections:
  - name: "projects"
    label: "Projects"
    folder: "src/content/projects"
    create: true
    slug: "{{slug}}"
    extension: "json"
    format: "json"
    fields:
      - { label: "Project Title", name: "title", widget: "string" }
      - { label: "Location / Short Summary", name: "description", widget: "text", required: false, default: "" }
      - { label: "Year", name: "year", widget: "number", value_type: "int", min: 1990, max: 2100 }
      - { label: "Tags", name: "tags", widget: "list", required: false, field: { label: "Tag", name: "tag", widget: "string" } }
      - { label: "Cover Image (Drag & Drop Upload)", name: "coverImage", widget: "image", required: false }
      - { label: "Or External Cover Image URL (Optional)", name: "coverImageUrl", widget: "string", required: false }
      - label: "Content Sections"
        name: "contentSections"
        widget: "list"
        required: false
        fields:
          - { label: "Section Heading", name: "heading", widget: "string", required: false }
          - { label: "Description Text", name: "text", widget: "text", required: false }
          - { label: "Section Image (Drag & Drop Upload)", name: "image", widget: "image", required: false }
          - { label: "Or External Section Image URL (Optional)", name: "imageUrl", widget: "string", required: false }
          - label: "Section Layout"
            name: "layout"
            widget: "select"
            default: "full-width"
            options:
              - { label: "Full Width", value: "full-width" }
              - { label: "Text Left / Image Right", value: "text-left" }
              - { label: "Text Right / Image Left", value: "text-right" }

  - name: "artworks"
    label: "Artworks"
    folder: "src/content/artworks"
    create: true
    slug: "{{slug}}"
    extension: "json"
    format: "json"
    fields:
      - { label: "Artwork Title", name: "title", widget: "string" }
      - { label: "Description", name: "description", widget: "text", required: false, default: "" }
      - { label: "Year", name: "year", widget: "number", value_type: "int", min: 1990, max: 2100 }
      - { label: "Tags", name: "tags", widget: "list", required: false, field: { label: "Tag", name: "tag", widget: "string" } }
      - { label: "Artwork Image (Drag & Drop Upload)", name: "image", widget: "image", required: false }
      - { label: "Or External Artwork Image URL (Optional)", name: "imageUrl", widget: "string", required: false }
```

### 3.3 Link the CMS in Footer (Optional)
Add a discrete link pointing to `withBase('/admin/')`.

---

## 4. Add Automated Content Verification & GitHub Pages Workflow

### 4.1 Create `scripts/verify-content.mjs`
Validate every JSON entry and verify all referenced local images exist on disk before building:

```js
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];

function checkImage(filePath, val) {
  if (!val || typeof val !== 'string') return;
  if (val.startsWith('http://') || val.startsWith('https://')) return;
  const rel = val.startsWith('/images/') ? val : `/images/portfolio/${val}`;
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

if (errors.length > 0) {
  console.error('Content verification failed:\n' + errors.map((e) => ` - ${e}`).join('\n'));
  process.exit(1);
}

console.log('Content & asset verification passed!');
```

Add `"verify": "node scripts/verify-content.mjs"` to `package.json` scripts.

### 4.2 Create `.github/workflows/deploy.yml`
```yaml
name: Verify and Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  verify-and-build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup pnpm
        uses: pnpm/action-setup@v4
        with:
          version: 10

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm

      - name: Install dependencies
        run: pnpm install --no-frozen-lockfile

      - name: Type-check Astro & Content Collections
        run: pnpm check

      - name: Verify content schemas & images
        run: pnpm verify

      - name: Build static site
        run: pnpm build

      - name: Upload Pages artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    needs: verify-and-build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

### 4.3 Verify Locally First
Run and confirm all three pass with exit code `0`:
```bash
pnpm check && pnpm verify && pnpm build
```

---

## 5. Publish to the GitHub Repository Website

### 5.1 Configure `.gitignore`
Ensure temporary, generated, and reference directories are excluded before staging:
```gitignore
.devenv*
node_modules/
dist/
.astro/
.env*
.direnv
```

### 5.2 Initialize Git & Create the Public Repository
Check authentication first:
```bash
gh auth status
```

Initialize Git, commit, create `<OWNER>/<REPO>` (public, so GitHub Pages is available on free plans), and push:
```bash
git init -b main
git add -A
git commit -m "Set up CMS and GitHub Pages workflow"
# Note: If a pre-commit hook (e.g. prettier) reformats files, re-run:
# git add -A && git commit -m "Set up CMS and GitHub Pages workflow"

gh repo create <OWNER>/<REPO> --public --source=. --remote=origin --push
```

### 5.3 Enable GitHub Pages (GitHub Actions Source)
Enable Pages with `build_type=workflow` on the repository (try `POST`, fallback to `PUT` if Pages was already initialized):
```bash
gh api -X POST repos/<OWNER>/<REPO>/pages -f build_type=workflow \
  || gh api -X PUT repos/<OWNER>/<REPO>/pages -f build_type=workflow
```

Confirm the Pages URL (`https://<OWNER>.github.io/<REPO>/`):
```bash
gh api repos/<OWNER>/<REPO>/pages --jq '{build_type, html_url, status}'
```

### 5.4 Watch Deployment & Verify Live Endpoints
Wait for the workflow run to finish green:
```bash
RUN_ID=$(gh run list -R <OWNER>/<REPO> --workflow=deploy.yml --limit 1 --json databaseId --jq '.[0].databaseId')
gh run watch "$RUN_ID" -R <OWNER>/<REPO> --exit-status
```

Verify HTTP `200` on the live repository website, subpages, CMS admin page, and CMS config:
```bash
curl -fsSL -o /dev/null -w "%{http_code}\n" "https://<OWNER>.github.io/<REPO>/"
curl -fsSL -o /dev/null -w "%{http_code}\n" "https://<OWNER>.github.io/<REPO>/admin/"
curl -fsSL -o /dev/null -w "%{http_code}\n" "https://<OWNER>.github.io/<REPO>/admin/config.yml"
```

Capture headless Chromium screenshots of both `https://<OWNER>.github.io/<REPO>/` and `https://<OWNER>.github.io/<REPO>/admin/` and visually inspect them to verify:
- All assets (`<img src>`) and CSS load properly under the `/<REPO>/` subpath.
- Sveltia CMS renders its **Sign In with GitHub** / **Sign In Using Access Token** screen without YAML or network errors.

---

## 6. Post-Publish Instructions for the Site Owner (Signing Into the CMS)

Once deployed, instruct the owner to log into the live CMS GUI:
1. In GitHub, open **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Set **Repository access** to **Only select repositories** → `<OWNER>/<REPO>`.
3. Under **Repository permissions**, set **Contents** to **Read and write** (leave everything else unset), generate the token, and copy it.
4. Open `https://<OWNER>.github.io/<REPO>/admin/`, click **Sign In Using Access Token**, and paste the token.
5. Any create/edit/upload saved in the GUI commits directly to `<OWNER>/<REPO>` on GitHub and triggers `.github/workflows/deploy.yml` to verify and republish the live site automatically.

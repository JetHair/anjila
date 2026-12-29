import fs from "node:fs";
import path from "node:path";
import { getEntry } from "astro:content";

export function withBase(pathStr: string): string {
  if (!pathStr) return pathStr;
  if (
    pathStr.startsWith("http://") ||
    pathStr.startsWith("https://") ||
    pathStr.startsWith("mailto:") ||
    pathStr.startsWith("tel:") ||
    pathStr.startsWith("data:") ||
    pathStr.startsWith("#")
  ) {
    return pathStr;
  }
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const clean = pathStr.startsWith("/") ? pathStr : `/${pathStr}`;
  if (base && (clean === base || clean.startsWith(`${base}/`))) return clean;
  return `${base}${clean}`;
}

export function resolveMedia(
  uploaded?: string | null,
  externalUrl?: string | null,
): string {
  const ext = externalUrl?.trim();
  if (ext) return withBase(ext);
  const up = uploaded?.trim();
  if (!up) return "";
  if (up.startsWith("http://") || up.startsWith("https://")) return up;
  if (up.startsWith("/")) return withBase(up);
  return withBase(`/images/portfolio/${up}`);
}

const FULL_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function formatFullDate(date: Date): string {
  return FULL_DATE_FORMATTER.format(date);
}

export function formatShortDate(date: Date): string {
  return SHORT_DATE_FORMATTER.format(date);
}

export function formatTags(tags?: string[] | null): string[] {
  if (!tags) return [];
  return tags
    .map((t) => t.trim())
    .filter((t) => t.length > 0 && t !== "." && t !== "-");
}

export function normalizePath(pathname: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  let p = pathname;
  if (base && p.startsWith(base)) {
    p = p.slice(base.length) || "/";
  }
  if (p.length > 1 && p.endsWith("/")) {
    p = p.slice(0, -1);
  }
  return p || "/";
}

function parseImageSize(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 24) return null;

  // PNG
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }

  // GIF
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) {
    return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
  }

  // WebP
  if (
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    const chunk = buf.toString("ascii", 12, 16);
    if (chunk === "VP8X" && buf.length >= 30) {
      return {
        width: 1 + buf.readUIntLE(24, 3),
        height: 1 + buf.readUIntLE(27, 3),
      };
    }
    if (chunk === "VP8 " && buf.length >= 30) {
      return {
        width: buf.readUInt16LE(26) & 0x3fff,
        height: buf.readUInt16LE(28) & 0x3fff,
      };
    }
    if (chunk === "VP8L" && buf.length >= 25) {
      const bits = buf.readUInt32LE(21);
      return {
        width: (bits & 0x3fff) + 1,
        height: ((bits >> 14) & 0x3fff) + 1,
      };
    }
  }

  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) break;
      const marker = buf[offset + 1];
      offset += 2;
      if (marker === 0xd8 || marker === 0xd9) continue;
      if (marker === 0xda) break;
      const size = buf.readUInt16BE(offset);
      if (
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf)
      ) {
        return {
          height: buf.readUInt16BE(offset + 3),
          width: buf.readUInt16BE(offset + 5),
        };
      }
      if (size < 2) break;
      offset += size;
    }
  }

  return null;
}

const dimensionCache = new Map<
  string,
  { width: number; height: number } | null
>();

export async function getImageDimensions(
  rawUploaded?: string | null,
): Promise<{ width: number; height: number } | null> {
  const up = rawUploaded?.trim();
  if (!up || up.startsWith("http://") || up.startsWith("https://")) return null;

  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const stripped =
    base && up.startsWith(`${base}/`) ? up.slice(base.length) : up;
  const rel = stripped.startsWith("/")
    ? stripped
    : `/images/portfolio/${stripped}`;
  if (dimensionCache.has(rel)) {
    return dimensionCache.get(rel) ?? null;
  }

  const diskPath = path.join(process.cwd(), "public", rel);
  if (!fs.existsSync(diskPath)) {
    dimensionCache.set(rel, null);
    return null;
  }

  try {
    const buf = fs.readFileSync(diskPath);
    const dims = parseImageSize(buf);
    dimensionCache.set(rel, dims);
    return dims;
  } catch {
    dimensionCache.set(rel, null);
    return null;
  }
}

export function normalizeExternalUrl(url?: string | null): string {
  const trimmed = (url ?? "").trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export async function getSiteSettings() {
  const [siteEntry, homepageEntry, aboutEntry] = await Promise.all([
    getEntry("siteSettings", "site"),
    getEntry("homepageSettings", "homepage"),
    getEntry("aboutSettings", "about"),
  ]);

  if (!siteEntry) {
    throw new Error("Missing src/content/settings/site.json");
  }
  if (!homepageEntry) {
    throw new Error("Missing src/content/settings/homepage.json");
  }
  if (!aboutEntry) {
    throw new Error("Missing src/content/settings/about.json");
  }

  const bioParagraphs = aboutEntry.data.bio
    ? aboutEntry.data.bio
        .split(/\r?\n\s*\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean)
    : aboutEntry.data.paragraphs;

  const links = aboutEntry.data.links
    .map((link) => ({
      label: link.label.trim(),
      url: normalizeExternalUrl(link.url),
      handle: link.handle.trim(),
    }))
    .filter((link) => Boolean(link.label && link.url));

  return {
    siteTitle: siteEntry.data.siteTitle,
    siteSubtitle: siteEntry.data.siteSubtitle,
    siteDescription: siteEntry.data.siteDescription,
    hero: homepageEntry.data,
    about: {
      heading: aboutEntry.data.heading,
      tagline: aboutEntry.data.tagline,
      portraitImage: aboutEntry.data.portraitImage,
      portraitImageUrl: aboutEntry.data.portraitImageUrl,
      paragraphs: bioParagraphs,
      disciplines: aboutEntry.data.disciplines,
      tools: aboutEntry.data.tools,
      location: aboutEntry.data.location,
      email: aboutEntry.data.email,
    },
    links,
  };
}

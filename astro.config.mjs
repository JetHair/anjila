import { defineConfig } from "astro/config";
import react from "@astrojs/react";

const BASE_PATH = "/anjila";

function rehypeBaseImages() {
  const visit = (node) => {
    if (
      node &&
      node.type === "element" &&
      node.tagName === "img" &&
      node.properties
    ) {
      const src = node.properties.src;
      if (
        typeof src === "string" &&
        src.startsWith("/images/") &&
        !src.startsWith(`${BASE_PATH}/`)
      ) {
        node.properties.src = `${BASE_PATH}${src}`;
      }
      if (!node.properties.loading) {
        node.properties.loading = "lazy";
      }
      if (!node.properties.decoding) {
        node.properties.decoding = "async";
      }
    }
    if (Array.isArray(node?.children)) {
      for (const child of node.children) {
        visit(child);
      }
    }
  };
  return (tree) => visit(tree);
}

export default defineConfig({
  site: "https://JetHair.github.io",
  base: BASE_PATH,
  output: "static",
  integrations: [react()],
  markdown: {
    rehypePlugins: [rehypeBaseImages],
  },
  build: {
    format: "directory",
  },
});

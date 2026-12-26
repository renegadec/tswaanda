import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Static hosts such as GitHub Pages do not automatically fall back to index.html
 * for client-side routes. Copying the built entry to 404.html gives those hosts
 * a working fallback for URLs like /products.
 */
function spaFallback() {
  let outDir = "dist";

  return {
    name: "tswaanda-spa-fallback",
    apply: "build",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const entry = resolve(outDir, "index.html");
      if (existsSync(entry)) copyFileSync(entry, resolve(outDir, "404.html"));
    },
  };
}

export default defineConfig({
  // Set VITE_BASE_PATH=/repo-name/ when building for a GitHub project page.
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [react(), spaFallback()],
  server: {
    // The optional local ops server keeps records in .data/ops-data.json.
    // Run it with a second terminal: `npm run ops:server`.
    proxy: {
      "/api": `http://127.0.0.1:${process.env.OPS_PORT || 4310}`,
    },
  },
});

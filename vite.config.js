import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, loadEnv } from "vite";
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

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const envValue = (key) => process.env[key] || env[key] || "";

  // Accept the names Supabase's "Framework" connection / Vercel integration
  // tends to create, as well as the two VITE_ names in the docs. Only these
  // two public values are passed through — never a service_role key.
  const supabaseUrl = String(
    envValue("VITE_SUPABASE_URL") ||
      envValue("NEXT_PUBLIC_SUPABASE_URL") ||
      envValue("SUPABASE_URL") ||
      ""
  ).trim();
  const supabaseAnonKey = String(
    envValue("VITE_SUPABASE_ANON_KEY") ||
      envValue("VITE_SUPABASE_PUBLISHABLE_KEY") ||
      envValue("NEXT_PUBLIC_SUPABASE_ANON_KEY") ||
      envValue("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") ||
      envValue("SUPABASE_ANON_KEY") ||
      envValue("SUPABASE_PUBLISHABLE_KEY") ||
      ""
  ).trim();

  return {
    // Set VITE_BASE_PATH=/repo-name/ when building for a GitHub project page.
    base: process.env.VITE_BASE_PATH || "/",
    plugins: [react(), spaFallback()],
    // Vite's import.meta.env only exposes VITE_* by default. These defines let
    // the app also pick up the common Supabase/Vercel variable names above.
    define: {
      __OPS_SUPABASE_URL__: JSON.stringify(supabaseUrl),
      __OPS_SUPABASE_ANON_KEY__: JSON.stringify(supabaseAnonKey),
    },
    server: {
      // The optional local ops server keeps records in .data/ops-data.json.
      // Run it with a second terminal: `npm run ops:server`.
      proxy: {
        "/api": `http://127.0.0.1:${process.env.OPS_PORT || 4310}`,
      },
    },
  };
});

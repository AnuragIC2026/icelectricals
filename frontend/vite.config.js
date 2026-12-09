import { defineConfig, loadEnv } from "vite";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import react from "@vitejs/plugin-react";

/**
 * One codebase, two sites — picked by Vite "mode" (works the same on Windows):
 *
 *   npm run build          → store, env from .env.production   → dist/
 *   npm run build:admin    → admin, env from .env.admin        → dist-admin/
 *   npm run dev / dev:admin                                    → localhost:5173 / :5174
 *   npm run build:demo / build:demo-admin → GitHub Pages preview (no backend)
 */
export default defineConfig(({ mode }) => {
  const isAdmin = mode === "admin" || mode === "admin-development" || mode === "demo-admin";
  const isDemo = mode === "demo" || mode === "demo-admin";

  const define = { "import.meta.env.VITE_APP": JSON.stringify(isAdmin ? "admin" : "store") };
  if (isDemo) {
    // GitHub Pages serves the repo under /icelectricals/; the admin demo sits in /admin/.
    define["import.meta.env.VITE_DEMO"] = JSON.stringify("true");
    define["import.meta.env.VITE_STORE_URL"] = JSON.stringify("/icelectricals/");
    define["import.meta.env.VITE_ADMIN_URL"] = JSON.stringify("/icelectricals/admin/");
  }

  const base = isDemo
    ? isAdmin
      ? "/icelectricals/admin/"
      : "/icelectricals/"
    : process.env.VITE_BASE || "/";

  // Put the real API origin into the .htaccess Content-Security-Policy.
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const apiUrl = process.env.VITE_API_URL || env.VITE_API_URL || "http://localhost:4000/api";
  const apiOrigin = new URL(apiUrl).origin;
  let outDir = "dist";

  return {
    base,
    define,
    // The admin site gets its own static files: a stricter .htaccess (noindex,
    // optional IP lock) and a robots.txt that blocks all crawlers.
    publicDir: isAdmin ? "public-admin" : "public",
    plugins: [
      react(),
      {
        name: "ic-csp-api-origin",
        configResolved(config) {
          outDir = config.build.outDir;
        },
        closeBundle() {
          const file = join(outDir, ".htaccess");
          if (existsSync(file)) writeFileSync(file, readFileSync(file, "utf8").replaceAll("__API_ORIGIN__", apiOrigin));
        },
      },
      {
        name: "ic-admin-html",
        transformIndexHtml(html) {
          if (!isAdmin) return html;
          return html
            .replace(/<title>[\s\S]*?<\/title>/, "<title>IC Electricals Admin</title>")
            .replace(/<meta name="description"[^>]*>/, '<meta name="robots" content="noindex, nofollow" />');
        },
      },
    ],
    server: {
      port: isAdmin ? 5174 : 5173,
    },
  };
});

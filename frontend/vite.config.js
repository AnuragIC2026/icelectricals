import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  // Served from the domain root on Hostinger. The GitHub Pages demo build sets
  // VITE_BASE=/icelectricals/ because Pages serves the site under the repo name.
  base: process.env.VITE_BASE || "/",
  plugins: [react()],
  server: {
    port: 5173,
  },
});

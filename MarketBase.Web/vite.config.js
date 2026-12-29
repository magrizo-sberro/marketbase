import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/*
 * This Vite configuration sets up the React plugin and custom dev-server headers.
 * The headers below relax COOP/COEP policies to avoid cross-origin isolation restrictions in development.
 */
export default defineConfig({
  plugins: [react()],
  server: {
    headers: {
      "Cross-Origin-Opener-Policy": "unsafe-none",
      "Cross-Origin-Embedder-Policy": "unsafe-none",
    },
  },
});

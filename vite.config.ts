import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  css: {
    postcss: "./postcss.config.js",
  },
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
    host: "0.0.0.0", // ← nécessaire pour exposer le serveur à Docker
    port: 5173, // ← ou un autre, mais il doit être exposé
    strictPort: true,
    watch: {
      usePolling: true, // ← important sur Docker Desktop (Mac/Win)
      interval: 100, // ← plus réactif
    },
  },
});

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

const pdfWasmRevision = createHash("sha256")
  .update(readFileSync(new URL("./public/wasm/qpdf.wasm", import.meta.url)))
  .digest("hex")
  .slice(0, 16);

export default defineConfig({
  optimizeDeps: {
    include: ["pdf-lib", "@neslinesli93/qpdf-wasm", "pdfjs-dist/build/pdf.mjs"],
  },
  define: {
    "import.meta.env.PDF_WASM_REVISION": JSON.stringify(pdfWasmRevision),
  },
  worker: {
    format: "es",
    rollupOptions: {
      output: {
        // Keep shared helpers outside the worker entry. A dynamic import must
        // never re-evaluate the entry and reset an active compression session.
        manualChunks: (id) =>
          id.replace(/\\/g, "/").endsWith("/pdfTools/pdfRuntime.js")
            ? "runtime"
            : undefined,
        entryFileNames: "assets/pdf-tools-[name]-[hash].js",
        chunkFileNames: "assets/pdf-tools-[name]-[hash].js",
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "robots.txt", "apple-touch-icon.png"],
      manifest: {
        name: "Undersigned - LDCE Exam Prep",
        short_name: "Undersigned",
        description: "MCQs, tools & rules for LDCE exams",
        start_url: "/",
        id: "/",
        scope: "/",
        display: "standalone",
        background_color: "#f9fafb",
        theme_color: "#1e40af",
        orientation: "portrait",
        icons: [
          {
            src: "/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any maskable",
          },
          {
            src: "/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        // Allow precaching of your ~3.46 MB main chunk
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        // Keep sourcemaps out of the precache
        manifestTransforms: [
          async (entries) => {
            const manifest = entries.filter(
              (e) =>
                !e.url.endsWith(".map") &&
                !e.url.startsWith("assets/pdf-tools-") &&
                !e.url.startsWith("assets/pdf.worker") &&
                e.url !== "wasm/qpdf.wasm",
            );
            return { manifest };
          },
        ],
        // Optional: runtime cache the big app chunk too
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }) =>
              sameOrigin &&
              (url.pathname.includes("/assets/pdf-tools-") ||
                /\/assets\/pdf\.worker[^/]*\.(?:mjs|js)$/.test(url.pathname) ||
                url.pathname.endsWith("/wasm/qpdf.wasm")),
            handler: "CacheFirst",
            options: {
              cacheName: "pdf-tools-assets-v2",
              expiration: { maxEntries: 80, maxAgeSeconds: 90 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            urlPattern: /assets\/index-.*\.js$/,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "app-js",
              expiration: { maxEntries: 10, maxAgeSeconds: 7 * 24 * 60 * 60 },
            },
          },
        ],
      },
    }),
  ],

  build: {
    sourcemap: true,
    rollupOptions: {
      output: {
        chunkFileNames: (chunk) =>
          chunk.moduleIds.some(
            (id) =>
              /\/src\/(?:components\/pdfTools|util\/pdfTools|util\/pdfCompression|pages\/Tools\/PDFUtility)/.test(
                id.replace(/\\/g, "/"),
              ) || id.includes("/node_modules/pdfjs-dist/"),
          )
            ? "assets/pdf-tools-[name]-[hash].js"
            : "assets/[name]-[hash].js",
        // Your explicit chunking (safe + predictable)
        manualChunks: {
          react: ["react", "react-dom"],
          // Remove lines for libs you don't use
          pdf: ["pdfjs-dist"],
          utils: ["lodash", "dayjs"],
        },
      },
    },
    // Optional: just silences Vite’s 500k warning (not related to Workbox)
    // chunkSizeWarningLimit: 2000,
  },
});

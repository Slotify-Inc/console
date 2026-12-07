import { defineConfig, type Plugin, type ResolvedConfig } from "vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

function enablePwaAfterSsrBuild(): Plugin {
  let resolved: ResolvedConfig | undefined;
  return {
    name: "slotify:enable-pwa-after-ssr-build",
    apply: "build",
    configResolved(config) {
      resolved = config;
    },
    closeBundle: {
      sequential: true,
      order: "pre",
      handler() {
        if (!resolved?.build.ssr) return;
        (resolved.build as { ssr: boolean | string }).ssr = false;
      },
    },
  };
}

const config = defineConfig(({ command }) => ({
  resolve: { tsconfigPaths: true },
  server: {
    allowedHosts: ["front.localcan.arekkusu.dev"],
    port: 5173,
    strictPort: true,
    // The API has no CORS: the browser talks to it through this origin.
    proxy: { "/api": "http://localhost:3000" },
  },
  // Self-contained server bundle: the Docker image ships dist/ without node_modules.
  ssr: { noExternal: command === "build" ? true : undefined },
  plugins: [
    devtools(),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
    enablePwaAfterSsrBuild(),
    VitePWA({
      injectRegister: null,
      registerType: "autoUpdate",
      outDir: "dist/client",
      manifest: {
        id: "/",
        name: "Slotify · Console d’administration",
        short_name: "Slotify",
        description: "Console d’administration de Slotify, réservée à l’équipe.",
        lang: "fr",
        dir: "ltr",
        start_url: "/",
        scope: "/",
        display: "standalone",
        theme_color: "#111111",
        background_color: "#111111",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,ico,png,svg,webp,woff,woff2}"],
        navigateFallback: undefined,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
      },
    }),
  ],
}));

export default config;

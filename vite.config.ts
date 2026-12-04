import { defineConfig } from "vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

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
  plugins: [devtools(), tailwindcss(), tanstackStart(), viteReact()],
}));

export default config;

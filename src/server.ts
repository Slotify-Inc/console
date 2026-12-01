import { fileURLToPath } from "node:url";
import handler from "@tanstack/react-start/server-entry";
import { serveStatic } from "srvx/static";

const API_URL = process.env.API_URL ?? "http://localhost:3000";

const staticFiles = serveStatic({ dir: fileURLToPath(new URL("../client", import.meta.url)) });

export default {
  // Read by the srvx CLI in production (replaces --static).
  middleware: [
    async (request: Request, next: () => Response | Promise<Response>) => {
      // srvx compresses static files with brotli level 11 on every request, which
      // saturates the pod's CPU: the reverse proxy compresses instead.
      const headers = new Headers(request.headers);
      headers.delete("accept-encoding");
      const response = await staticFiles(
        new Request(request.url, { method: request.method, headers }),
        next,
      );
      if (!response.ok || !new URL(request.url).pathname.startsWith("/assets/")) return response;
      // Hashed file names: safe to cache forever.
      const cached = new Response(response.body, response);
      cached.headers.set("cache-control", "public, max-age=31536000, immutable");
      return cached;
    },
  ],
  // The API has no CORS: in production this server proxies /api like Vite does in dev.
  fetch(request: Request) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return handler.fetch(request);
    const headers = new Headers(request.headers);
    // A reverse proxy in front of the API routes on Host, and fetch decompresses
    // bodies while keeping content-encoding: let fetch set both.
    headers.delete("host");
    headers.delete("accept-encoding");
    return fetch(new URL(url.pathname + url.search, API_URL), {
      method: request.method,
      headers,
      body: request.body,
      redirect: "manual",
      duplex: "half",
    } as RequestInit);
  },
};

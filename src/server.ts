import { fileURLToPath } from "node:url";
import handler from "@tanstack/react-start/server-entry";
import { serveStatic } from "srvx/static";

const API_URL = process.env.API_URL ?? "http://localhost:3000";

const staticFiles = serveStatic({ dir: fileURLToPath(new URL("../client", import.meta.url)) });

export default {
  middleware: [
    async (_request: Request, next: () => Response | Promise<Response>) => {
      const response = await next();
      const headers = new Headers(response.headers);
      headers.set("x-robots-tag", "noindex, nofollow");
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    },
    async (request: Request, next: () => Response | Promise<Response>) => {
      const headers = new Headers(request.headers);
      headers.delete("accept-encoding");
      const response = await staticFiles(
        new Request(request.url, { method: request.method, headers }),
        next,
      );
      const { pathname } = new URL(request.url);
      if (response.ok && pathname.endsWith(".webmanifest")) {
        const manifest = new Response(response.body, response);
        manifest.headers.set("content-type", "application/manifest+json");
        return manifest;
      }
      if (!response.ok || !pathname.startsWith("/assets/")) return response;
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

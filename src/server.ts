import handler from "@tanstack/react-start/server-entry";

const API_URL = process.env.API_URL ?? "http://localhost:3000";

export default {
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

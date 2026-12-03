import { Schema } from "effect";
import { ApiError } from "@/lib/api/api-error";
import { clearToken, getToken, setToken } from "@/lib/auth/token-storage";
import { env } from "@/lib/env";

export type RequestOptions = {
  body?: unknown;
  signal?: AbortSignal;
};

type ApiMethod = {
  <TSchema extends Schema.ConstraintDecoder<unknown>>(
    path: string,
    options: RequestOptions & { schema: TSchema },
  ): Promise<TSchema["Type"]>;
  (path: string, options?: RequestOptions): Promise<void>;
};

const SESSION_PATHS = new Set(["/auth/login", "/auth/refresh", "/auth/logout"]);

const refreshResponseSchema = Schema.Struct({
  token: Schema.Struct({ accessToken: Schema.String, expiresIn: Schema.Finite }),
});

const apiUrl = (path: string) => new URL(`${env.VITE_API_URL}${path}`, window.location.origin);

let pendingRefresh: Promise<string | null> | null = null;

const exchangeRefreshToken = async (rejectedToken: string | null) => {
  const current = getToken();
  if (current && current !== rejectedToken) return current;
  const response = await fetch(apiUrl("/auth/refresh"), {
    method: "POST",
    headers: { Accept: "application/json" },
  });
  if (response.status === 401) {
    clearToken();
    return null;
  }
  if (!response.ok) throw await ApiError.fromResponse(response);
  const { token } = Schema.decodeUnknownSync(refreshResponseSchema)(await response.json());
  setToken(token.accessToken, token.expiresIn);
  return token.accessToken;
};

const refreshAccessToken = (rejectedToken: string | null) => {
  pendingRefresh ??= navigator.locks
    .request("slotify:refresh", () => exchangeRefreshToken(rejectedToken))
    .finally(() => {
      pendingRefresh = null;
    });
  return pendingRefresh;
};

async function request(
  method: string,
  path: string,
  { body, signal }: RequestOptions,
): Promise<unknown> {
  const canRefresh = !SESSION_PATHS.has(path);
  const send = (token: string | null) => {
    const headers = new Headers({ Accept: "application/json" });
    if (token) headers.set("Authorization", `Bearer ${token}`);
    if (body !== undefined) headers.set("Content-Type", "application/json");
    return fetch(apiUrl(path), {
      method,
      headers,
      signal,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  };

  let token = getToken();
  if (!token && canRefresh) token = await refreshAccessToken(null);
  let response = await send(token);
  if (response.status === 401 && token && canRefresh) {
    const refreshed = await refreshAccessToken(token);
    if (refreshed) response = await send(refreshed);
  }

  if (!response.ok) throw await ApiError.fromResponse(response);
  if (response.status === 204) return undefined;
  return response.json();
}

const createMethod = (method: string): ApiMethod =>
  (async (
    path: string,
    { schema, ...options }: RequestOptions & { schema?: Schema.ConstraintDecoder<unknown> } = {},
  ) => {
    const data = await request(method, path, options);
    return schema ? Schema.decodeUnknownSync(schema)(data) : undefined;
  }) as ApiMethod;

export const api = {
  get: createMethod("GET"),
  post: createMethod("POST"),
  put: createMethod("PUT"),
  patch: createMethod("PATCH"),
  delete: createMethod("DELETE"),
};

import { Schema } from "effect";
import { ApiError } from "@/lib/api/api-error";
import { clearToken, getToken } from "@/lib/auth/token-storage";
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

async function request(
  method: string,
  path: string,
  { body, signal }: RequestOptions,
): Promise<unknown> {
  const headers = new Headers({ Accept: "application/json" });
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (body !== undefined) headers.set("Content-Type", "application/json");

  const response = await fetch(new URL(`${env.VITE_API_URL}${path}`, window.location.origin), {
    method,
    headers,
    signal,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    // A rejected token is dead for good: drop it so the guard sends the admin
    // back to /login on the next navigation.
    if (response.status === 401 && token) clearToken();
    throw await ApiError.fromResponse(response);
  }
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

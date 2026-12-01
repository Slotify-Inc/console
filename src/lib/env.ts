import { Schema } from "effect";

const envSchema = Schema.Struct({
  // Relative in dev: Vite proxies /api to the API (no CORS on the API side).
  VITE_API_URL: Schema.String.check(Schema.isMinLength(1)),
  VITE_SITE_URL: Schema.String.check(Schema.isMinLength(1)),
});

export const env = Schema.decodeUnknownSync(envSchema)(import.meta.env);

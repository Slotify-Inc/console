import { Schema } from "effect";

const STORAGE_KEY = "slotify:session";

const storedTokenSchema = Schema.fromJsonString(
  Schema.Struct({ accessToken: Schema.String, expiresAt: Schema.Finite }),
);
const decodeStoredToken = Schema.decodeUnknownOption(storedTokenSchema);

const EXPIRY_MARGIN_MS = 30_000;

const readSession = () => {
  if (typeof window === "undefined") return null;
  const stored = decodeStoredToken(localStorage.getItem(STORAGE_KEY));
  if (stored._tag === "None" || stored.value.expiresAt - EXPIRY_MARGIN_MS <= Date.now()) {
    return null;
  }
  return stored.value;
};

export const getToken = (): string | null => readSession()?.accessToken ?? null;

export const setToken = (accessToken: string, expiresInSeconds: number) =>
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      accessToken,
      expiresAt: Date.now() + expiresInSeconds * 1000,
    }),
  );

export const clearToken = () => localStorage.removeItem(STORAGE_KEY);

import { userSchema } from "@/features/auth/schemas/auth.schema";
import { api } from "@/lib/api/client";

export const getMe = (signal?: AbortSignal) => api.get("/users/me", { schema: userSchema, signal });

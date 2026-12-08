import { Schema } from "effect";
import { userSchema } from "@/features/auth/schemas/auth.schema";
import { api } from "@/lib/api/client";

export const getAdmins = (signal?: AbortSignal) =>
  api.get("/users/admins", { schema: Schema.Array(userSchema), signal });

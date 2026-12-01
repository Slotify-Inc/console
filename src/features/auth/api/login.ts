import { authSchema } from "@/features/auth/schemas/auth.schema";
import type { LoginInput } from "@/features/auth/types/auth.types";
import { api } from "@/lib/api/client";

export const login = (input: LoginInput) =>
  api.post("/auth/login", { schema: authSchema, body: input });

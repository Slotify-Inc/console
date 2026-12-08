import type { AdminInput } from "@/features/account/types/account.types";
import { userSchema } from "@/features/auth/schemas/auth.schema";
import { api } from "@/lib/api/client";

export const createAdmin = (input: AdminInput) =>
  api.post("/users/admins", { schema: userSchema, body: input });

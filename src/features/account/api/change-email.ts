import type { EmailInput } from "@/features/account/types/account.types";
import { userSchema } from "@/features/auth/schemas/auth.schema";
import { api } from "@/lib/api/client";

export const changeEmail = (input: EmailInput) =>
  api.patch("/users/me/email", { schema: userSchema, body: input });

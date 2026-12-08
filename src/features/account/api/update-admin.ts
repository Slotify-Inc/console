import type { AdminProfileInput } from "@/features/account/types/account.types";
import { userSchema } from "@/features/auth/schemas/auth.schema";
import { api } from "@/lib/api/client";

export const updateAdmin = (id: string, input: AdminProfileInput) =>
  api.patch(`/users/admins/${id}`, { schema: userSchema, body: input });

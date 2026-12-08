import type { PasswordInput } from "@/features/account/types/account.types";
import { api } from "@/lib/api/client";

export const changePassword = ({ currentPassword, newPassword }: PasswordInput) =>
  api.put("/users/me/password", { body: { currentPassword, newPassword } });

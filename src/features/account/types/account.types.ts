import type {
  adminFormSchema,
  emailFormSchema,
  passwordFormSchema,
} from "@/features/account/schemas/account.schema";

export type EmailInput = typeof emailFormSchema.Type;
export type PasswordInput = typeof passwordFormSchema.Type;
export type AdminInput = typeof adminFormSchema.Type;

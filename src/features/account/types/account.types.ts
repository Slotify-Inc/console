import type {
  adminFormSchema,
  adminProfileSchema,
  emailFormSchema,
  passwordFormSchema,
} from "@/features/account/schemas/account.schema";

export type EmailInput = typeof emailFormSchema.Type;
export type PasswordInput = typeof passwordFormSchema.Type;
export type AdminInput = typeof adminFormSchema.Type;
export type AdminProfileInput = typeof adminProfileSchema.Type;

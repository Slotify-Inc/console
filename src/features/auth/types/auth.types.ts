import type { loginFormSchema, userSchema } from "@/features/auth/schemas/auth.schema";

export type User = typeof userSchema.Type;

export type LoginInput = typeof loginFormSchema.Type;

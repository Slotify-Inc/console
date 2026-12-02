import type {
  customerFormSchema,
  customerSchema,
} from "@/features/customers/schemas/customer.schema";

export type Customer = typeof customerSchema.Type;
export type CustomerFormInput = typeof customerFormSchema.Type;
export type CustomerFilters = { search: string; accounts: boolean; page: number };
export type CustomerOption = { id: string; name: string; phone: string; email?: string };

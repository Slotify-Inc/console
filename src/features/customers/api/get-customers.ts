import { customerPageSchema } from "@/features/customers/schemas/customer.schema";
import type { CustomerFilters } from "@/features/customers/types/customer.types";
import { api } from "@/lib/api/client";

export const getCustomers = (
  businessId: string,
  { search, accounts, page }: CustomerFilters,
  signal?: AbortSignal,
) =>
  api.get(
    `/businesses/${businessId}/customers?${new URLSearchParams({
      ...(search ? { search } : {}),
      ...(accounts ? { accounts: "true" } : {}),
      page: String(page),
    })}`,
    { schema: customerPageSchema, signal },
  );

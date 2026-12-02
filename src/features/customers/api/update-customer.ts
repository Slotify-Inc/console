import type { CustomerFormInput } from "@/features/customers/types/customer.types";
import { api } from "@/lib/api/client";

export const updateCustomer = (businessId: string, key: string, input: CustomerFormInput) =>
  api.put(`/businesses/${businessId}/customers/${encodeURIComponent(key)}`, {
    body: { customerName: input.customerName, customerPhone: input.customerPhone || null },
  });

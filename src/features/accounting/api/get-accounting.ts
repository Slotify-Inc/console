import { accountingSchema } from "@/features/accounting/schemas/accounting.schema";
import { api } from "@/lib/api/client";

export const getAccounting = (businessId: string, year: number, signal?: AbortSignal) =>
  api.get(
    `/businesses/${encodeURIComponent(businessId)}/accounting?${new URLSearchParams({ year: String(year) })}`,
    { schema: accountingSchema, signal },
  );

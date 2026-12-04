import { closureSchema } from "@/features/accounting/schemas/accounting.schema";
import { api } from "@/lib/api/client";

export const closeRegister = (businessId: string) =>
  api.post(`/businesses/${encodeURIComponent(businessId)}/closures`, { schema: closureSchema });

import { businessSchema } from "@/features/businesses/schemas/business.schema";
import { api } from "@/lib/api/client";

export const restoreBusiness = (id: string) =>
  api.post(`/businesses/${encodeURIComponent(id)}/restore`, { schema: businessSchema });

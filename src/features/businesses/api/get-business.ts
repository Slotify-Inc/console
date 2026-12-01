import { businessSchema } from "@/features/businesses/schemas/business.schema";
import { api } from "@/lib/api/client";

export const getBusiness = (id: string, signal?: AbortSignal) =>
  api.get(`/businesses/${encodeURIComponent(id)}`, { schema: businessSchema, signal });

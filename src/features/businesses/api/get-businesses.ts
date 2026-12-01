import { businessListSchema } from "@/features/businesses/schemas/business.schema";
import { api } from "@/lib/api/client";

export const getBusinesses = (signal?: AbortSignal) =>
  api.get("/businesses", { schema: businessListSchema, signal });

import { businessListSchema } from "@/features/businesses/schemas/business.schema";
import { api } from "@/lib/api/client";

export const getArchivedBusinesses = (signal?: AbortSignal) =>
  api.get("/businesses/archived", { schema: businessListSchema, signal });

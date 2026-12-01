import { businessSchema } from "@/features/businesses/schemas/business.schema";
import type { BusinessInput } from "@/features/businesses/types/business.types";
import { api } from "@/lib/api/client";

export const createBusiness = (input: BusinessInput) =>
  api.post("/businesses", { schema: businessSchema, body: input });

import { api } from "@/lib/api/client";

export const orderBusinesses = (ids: readonly string[]) =>
  api.put("/businesses/order", { body: { ids } });

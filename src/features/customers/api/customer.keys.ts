import type { CustomerFilters } from "@/features/customers/types/customer.types";

export const customerKeys = {
  all: ["customers"] as const,
  lists: () => [...customerKeys.all, "list"] as const,
  businessLists: (businessId: string) => [...customerKeys.lists(), businessId] as const,
  list: (businessId: string, filters: CustomerFilters) =>
    [...customerKeys.businessLists(businessId), filters] as const,
};

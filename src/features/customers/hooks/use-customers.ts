import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { customerKeys } from "@/features/customers/api/customer.keys";
import { getCustomers } from "@/features/customers/api/get-customers";
import type { CustomerFilters } from "@/features/customers/types/customer.types";

export const customersQueryOptions = (businessId: string, filters: CustomerFilters) => ({
  queryKey: customerKeys.list(businessId, filters),
  queryFn: ({ signal }: { signal: AbortSignal }) => getCustomers(businessId, filters, signal),
});

export const useCustomers = (businessId: string, filters: CustomerFilters, enabled = true) =>
  useQuery({
    ...customersQueryOptions(businessId, filters),
    enabled,
    placeholderData: keepPreviousData,
  });

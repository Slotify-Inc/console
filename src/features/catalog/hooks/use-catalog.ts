import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { catalogKeys } from "@/features/catalog/api/catalog.keys";
import { getCatalog } from "@/features/catalog/api/get-catalog";

export const catalogQueryOptions = (businessId: string) =>
  queryOptions({
    queryKey: catalogKeys.detail(businessId),
    queryFn: ({ signal }) => getCatalog(businessId, signal),
  });

export const useCatalog = (businessId: string) => useSuspenseQuery(catalogQueryOptions(businessId));

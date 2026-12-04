import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { accountingKeys } from "@/features/accounting/api/accounting.keys";
import { getClosures } from "@/features/accounting/api/get-closures";

export const closuresQueryOptions = (businessId: string) =>
  queryOptions({
    queryKey: accountingKeys.closures(businessId),
    queryFn: ({ signal }) => getClosures(businessId, signal),
  });

export const useClosures = (businessId: string) =>
  useSuspenseQuery(closuresQueryOptions(businessId));

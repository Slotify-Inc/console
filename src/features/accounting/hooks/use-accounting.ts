import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { accountingKeys } from "@/features/accounting/api/accounting.keys";
import { getAccounting } from "@/features/accounting/api/get-accounting";

export const accountingQueryOptions = (businessId: string, year: number) =>
  queryOptions({
    queryKey: accountingKeys.year(businessId, year),
    queryFn: ({ signal }) => getAccounting(businessId, year, signal),
  });

export const useAccounting = (businessId: string, year: number) =>
  useSuspenseQuery(accountingQueryOptions(businessId, year));

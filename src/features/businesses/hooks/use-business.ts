import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { businessKeys } from "@/features/businesses/api/business.keys";
import { getBusiness } from "@/features/businesses/api/get-business";

export const businessQueryOptions = (id: string) =>
  queryOptions({
    queryKey: businessKeys.detail(id),
    queryFn: ({ signal }) => getBusiness(id, signal),
  });

export const useBusiness = (id: string) => useSuspenseQuery(businessQueryOptions(id));

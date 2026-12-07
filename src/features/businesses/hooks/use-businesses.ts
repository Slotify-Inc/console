import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { businessKeys } from "@/features/businesses/api/business.keys";
import { getBusinesses } from "@/features/businesses/api/get-businesses";

export const businessesQueryOptions = () =>
  queryOptions({
    queryKey: businessKeys.lists(),
    queryFn: ({ signal }) => getBusinesses(signal),
  });

export const useBusinessId = () =>
  useSuspenseQuery({ ...businessesQueryOptions(), select: (businesses) => businesses[0]?.id }).data;

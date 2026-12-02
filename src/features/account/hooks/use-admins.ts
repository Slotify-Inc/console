import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { accountKeys } from "@/features/account/api/account.keys";
import { getAdmins } from "@/features/account/api/get-admins";

export const adminsQueryOptions = () =>
  queryOptions({
    queryKey: accountKeys.admins(),
    queryFn: ({ signal }) => getAdmins(signal),
  });

export const useAdmins = () => useSuspenseQuery(adminsQueryOptions());

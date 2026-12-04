import { useQuery } from "@tanstack/react-query";
import { businessKeys } from "@/features/businesses/api/business.keys";
import { getArchivedBusinesses } from "@/features/businesses/api/get-archived-businesses";

export const useArchivedBusinesses = () =>
  useQuery({
    queryKey: businessKeys.archived(),
    queryFn: ({ signal }) => getArchivedBusinesses(signal),
  });

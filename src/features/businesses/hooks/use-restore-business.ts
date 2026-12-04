import { useMutation, useQueryClient } from "@tanstack/react-query";
import { businessKeys } from "@/features/businesses/api/business.keys";
import { restoreBusiness } from "@/features/businesses/api/restore-business";

export const useRestoreBusiness = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: restoreBusiness,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: businessKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: businessKeys.archived() }),
      ]),
  });
};

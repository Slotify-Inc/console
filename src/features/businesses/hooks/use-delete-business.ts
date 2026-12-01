import { useMutation, useQueryClient } from "@tanstack/react-query";
import { businessKeys } from "@/features/businesses/api/business.keys";
import { deleteBusiness } from "@/features/businesses/api/delete-business";

export const useDeleteBusiness = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteBusiness(id),
    onSuccess: () => {
      // Drop the detail entry instead of refetching it: it would 404.
      queryClient.removeQueries({ queryKey: businessKeys.detail(id) });
      return queryClient.invalidateQueries({ queryKey: businessKeys.lists() });
    },
  });
};

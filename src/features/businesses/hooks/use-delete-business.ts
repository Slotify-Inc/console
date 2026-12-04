import { useMutation, useQueryClient } from "@tanstack/react-query";
import { businessKeys } from "@/features/businesses/api/business.keys";
import { deleteBusiness } from "@/features/businesses/api/delete-business";

export const useDeleteBusiness = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteBusiness(id),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: businessKeys.detail(id) });
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: businessKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: businessKeys.archived() }),
      ]);
    },
  });
};

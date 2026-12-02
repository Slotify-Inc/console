import { useMutation, useQueryClient } from "@tanstack/react-query";
import { catalogKeys } from "@/features/catalog/api/catalog.keys";
import { deleteService } from "@/features/catalog/api/delete-service";

export const useDeleteService = (businessId: string, id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteService(businessId, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: catalogKeys.detail(businessId) }),
  });
};

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { catalogKeys } from "@/features/catalog/api/catalog.keys";
import { deleteCategory } from "@/features/catalog/api/delete-category";

export const useDeleteCategory = (businessId: string, id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteCategory(businessId, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: catalogKeys.detail(businessId) }),
  });
};

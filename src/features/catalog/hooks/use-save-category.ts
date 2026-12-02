import { useMutation, useQueryClient } from "@tanstack/react-query";
import { catalogKeys } from "@/features/catalog/api/catalog.keys";
import { createCategory } from "@/features/catalog/api/create-category";
import { updateCategory } from "@/features/catalog/api/update-category";
import type { CategoryInput } from "@/features/catalog/types/catalog.types";

export const useSaveCategory = (businessId: string, id?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CategoryInput) =>
      id ? updateCategory(businessId, id, input) : createCategory(businessId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: catalogKeys.detail(businessId) }),
  });
};

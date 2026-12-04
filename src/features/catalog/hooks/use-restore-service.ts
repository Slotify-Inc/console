import { useMutation, useQueryClient } from "@tanstack/react-query";
import { catalogKeys } from "@/features/catalog/api/catalog.keys";
import { restoreService } from "@/features/catalog/api/restore-service";

export const useRestoreService = (businessId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => restoreService(businessId, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: catalogKeys.detail(businessId) }),
  });
};

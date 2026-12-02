import { useMutation, useQueryClient } from "@tanstack/react-query";
import { catalogKeys } from "@/features/catalog/api/catalog.keys";
import { createService } from "@/features/catalog/api/create-service";
import { updateService } from "@/features/catalog/api/update-service";
import type { ServiceInput } from "@/features/catalog/types/catalog.types";

export const useSaveService = (businessId: string, id?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ServiceInput) =>
      id ? updateService(businessId, id, input) : createService(businessId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: catalogKeys.detail(businessId) }),
  });
};

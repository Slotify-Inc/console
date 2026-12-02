import { useMutation, useQueryClient } from "@tanstack/react-query";
import { businessKeys } from "@/features/businesses/api/business.keys";
import { updateBusinessSettings } from "@/features/businesses/api/update-business-settings";
import type { BusinessSettings } from "@/features/businesses/types/business.types";

export const useSaveBusinessSettings = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: BusinessSettings) => updateBusinessSettings(id, settings),
    onSuccess: (business) => {
      queryClient.setQueryData(businessKeys.detail(id), business);
      return queryClient.invalidateQueries({ queryKey: businessKeys.lists() });
    },
  });
};

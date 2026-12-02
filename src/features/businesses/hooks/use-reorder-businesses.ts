import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { businessKeys } from "@/features/businesses/api/business.keys";
import { orderBusinesses } from "@/features/businesses/api/order-businesses";
import type { BusinessLite } from "@/features/businesses/types/business.types";
import { getErrorMessage } from "@/lib/api/api-error";

export const useReorderBusinesses = () => {
  const queryClient = useQueryClient();
  const queryKey = businessKeys.lists();
  const mutationKey = [...queryKey, "reorder"];

  return useMutation({
    mutationKey,
    mutationFn: orderBusinesses,
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<readonly BusinessLite[]>(queryKey);
      if (previous)
        queryClient.setQueryData(
          queryKey,
          ids.map((id) => previous.find((business) => business.id === id)!),
        );
      return { previous };
    },
    onError: (error, _, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error("Ordre non enregistré", { description: getErrorMessage(error) });
    },
    onSettled: () =>
      queryClient.isMutating({ mutationKey }) === 1
        ? queryClient.invalidateQueries({ queryKey })
        : undefined,
  });
};

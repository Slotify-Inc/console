import { useMutation, useQueryClient } from "@tanstack/react-query";
import { businessKeys } from "@/features/businesses/api/business.keys";
import { createBusiness } from "@/features/businesses/api/create-business";
import { updateBusiness } from "@/features/businesses/api/update-business";
import type { BusinessInput } from "@/features/businesses/types/business.types";

// Create when no id is given, update otherwise: the form is the same.
export const useSaveBusiness = (id?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: BusinessInput) =>
      id ? updateBusiness({ id, ...input }) : createBusiness(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: businessKeys.lists() }),
  });
};

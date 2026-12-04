import { useMutation, useQueryClient } from "@tanstack/react-query";
import { accountingKeys } from "@/features/accounting/api/accounting.keys";
import { closeRegister } from "@/features/accounting/api/close-register";

export const useCloseRegister = (businessId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => closeRegister(businessId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: accountingKeys.closures(businessId) }),
  });
};

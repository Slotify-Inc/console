import { useMutation, useQueryClient } from "@tanstack/react-query";
import { accountKeys } from "@/features/account/api/account.keys";
import { createAdmin } from "@/features/account/api/create-admin";

export const useCreateAdmin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdmin,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: accountKeys.admins() }),
  });
};

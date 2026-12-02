import { useMutation, useQueryClient } from "@tanstack/react-query";
import { accountKeys } from "@/features/account/api/account.keys";
import { deleteAdmin } from "@/features/account/api/delete-admin";

export const useDeleteAdmin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAdmin,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: accountKeys.admins() }),
  });
};

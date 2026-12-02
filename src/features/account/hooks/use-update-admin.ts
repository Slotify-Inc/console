import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { accountKeys } from "@/features/account/api/account.keys";
import { updateAdmin } from "@/features/account/api/update-admin";
import type { AdminProfileInput } from "@/features/account/types/account.types";
import { authKeys } from "@/features/auth/api/auth.keys";
import type { User } from "@/features/auth/types/auth.types";

export const useUpdateAdmin = (id: string) => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (input: AdminProfileInput) => updateAdmin(id, input),
    onSuccess: async (admin) => {
      if (queryClient.getQueryData<User | null>(authKeys.me())?.id === admin.id) {
        queryClient.setQueryData(authKeys.me(), admin);
        await router.invalidate();
      }
      await queryClient.invalidateQueries({ queryKey: accountKeys.admins() });
    },
  });
};

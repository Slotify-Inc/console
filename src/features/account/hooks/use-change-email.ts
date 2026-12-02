import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { accountKeys } from "@/features/account/api/account.keys";
import { changeEmail } from "@/features/account/api/change-email";
import { authKeys } from "@/features/auth/api/auth.keys";

export const useChangeEmail = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: changeEmail,
    onSuccess: async (user) => {
      queryClient.setQueryData(authKeys.me(), user);
      // The signed-in user reaches the layout through the route context.
      await Promise.all([
        router.invalidate(),
        queryClient.invalidateQueries({ queryKey: accountKeys.admins() }),
      ]);
    },
  });
};

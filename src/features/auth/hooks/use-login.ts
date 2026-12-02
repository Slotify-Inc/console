import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authKeys } from "@/features/auth/api/auth.keys";
import { login } from "@/features/auth/api/login";
import { logout } from "@/features/auth/api/logout";
import type { LoginInput } from "@/features/auth/types/auth.types";
import { setToken } from "@/lib/auth/token-storage";

export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: LoginInput) => {
      const session = await login(input);
      // The console is admin-only: a regular user's token is never kept.
      if (session.user.role !== "admin") {
        await logout();
        throw new Error("Accès réservé aux administrateurs.");
      }
      return session;
    },
    onSuccess: ({ user, token }) => {
      setToken(token.accessToken, token.expiresIn);
      queryClient.setQueryData(authKeys.me(), user);
    },
  });
};

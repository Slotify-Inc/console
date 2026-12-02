import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { logout } from "@/features/auth/api/logout";
import { clearToken } from "@/lib/auth/token-storage";

export const useLogout = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return async () => {
    await logout().catch(() => undefined);
    clearToken();
    queryClient.clear();
    void navigate({ to: "/login" });
  };
};

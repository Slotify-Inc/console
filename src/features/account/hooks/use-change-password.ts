import { useMutation } from "@tanstack/react-query";
import { changePassword } from "@/features/account/api/change-password";

export const useChangePassword = () => useMutation({ mutationFn: changePassword });

import { queryOptions } from "@tanstack/react-query";
import { authKeys } from "@/features/auth/api/auth.keys";
import { getMe } from "@/features/auth/api/get-me";
import { isApiError } from "@/lib/api/api-error";

// null = signed out (no access token and no valid refresh cookie). Only runs in the browser (routes using it are ssr: false).
export const meQueryOptions = () =>
  queryOptions({
    queryKey: authKeys.me(),
    queryFn: async ({ signal }) => {
      try {
        return await getMe(signal);
      } catch (error) {
        if (isApiError(error, 401)) return null;
        throw error;
      }
    },
  });

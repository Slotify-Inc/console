import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { employeeKeys } from "@/features/employees/api/employee.keys";
import { orderEmployees } from "@/features/employees/api/order-employees";
import type { Employee } from "@/features/employees/types/employee.types";
import { getErrorMessage } from "@/lib/api/api-error";

export const useReorderEmployees = (businessId: string) => {
  const queryClient = useQueryClient();
  const queryKey = employeeKeys.list(businessId);
  const mutationKey = [...queryKey, "reorder"];

  return useMutation({
    mutationKey,
    mutationFn: (ids: readonly string[]) => orderEmployees(businessId, ids),
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<readonly Employee[]>(queryKey);
      if (previous)
        queryClient.setQueryData(
          queryKey,
          ids.map((id) => previous.find((employee) => employee.id === id)!),
        );
      return { previous };
    },
    onError: (error, _, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error("Ordre non enregistré", { description: getErrorMessage(error) });
    },
    onSettled: () =>
      queryClient.isMutating({ mutationKey }) === 1
        ? queryClient.invalidateQueries({ queryKey })
        : undefined,
  });
};

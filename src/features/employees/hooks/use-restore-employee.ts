import { useMutation, useQueryClient } from "@tanstack/react-query";
import { employeeKeys } from "@/features/employees/api/employee.keys";
import { restoreEmployee } from "@/features/employees/api/restore-employee";

export const useRestoreEmployee = (businessId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => restoreEmployee(businessId, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: employeeKeys.list(businessId) }),
  });
};

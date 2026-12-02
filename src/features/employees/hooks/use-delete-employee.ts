import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteEmployee } from "@/features/employees/api/delete-employee";
import { employeeKeys } from "@/features/employees/api/employee.keys";

export const useDeleteEmployee = (businessId: string, id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteEmployee(businessId, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: employeeKeys.list(businessId) }),
  });
};

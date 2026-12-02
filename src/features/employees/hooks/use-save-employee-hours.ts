import { useMutation, useQueryClient } from "@tanstack/react-query";
import { employeeKeys } from "@/features/employees/api/employee.keys";
import { updateEmployee } from "@/features/employees/api/update-employee";
import type { Employee } from "@/features/employees/types/employee.types";

export const useSaveEmployeeHours = (businessId: string, id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (openingHours: Employee["openingHours"]) =>
      updateEmployee(businessId, id, { openingHours }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: employeeKeys.list(businessId) }),
  });
};

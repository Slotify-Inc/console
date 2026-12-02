import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createEmployee } from "@/features/employees/api/create-employee";
import { employeeKeys } from "@/features/employees/api/employee.keys";
import { updateEmployee } from "@/features/employees/api/update-employee";
import type { EmployeeFormValues } from "@/features/employees/types/employee.types";

export const useSaveEmployee = (businessId: string, id?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: EmployeeFormValues) =>
      id
        ? updateEmployee(businessId, id, input)
        : createEmployee(businessId, { ...input, openingHours: null }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: employeeKeys.list(businessId) }),
  });
};

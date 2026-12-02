import { employeeSchema } from "@/features/employees/schemas/employee.schema";
import type { EmployeeInput } from "@/features/employees/types/employee.types";
import { api } from "@/lib/api/client";

export const updateEmployee = (businessId: string, id: string, input: Partial<EmployeeInput>) =>
  api.patch(`/businesses/${encodeURIComponent(businessId)}/employees/${encodeURIComponent(id)}`, {
    schema: employeeSchema,
    body: input,
  });

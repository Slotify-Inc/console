import { employeeSchema } from "@/features/employees/schemas/employee.schema";
import type { EmployeeInput } from "@/features/employees/types/employee.types";
import { api } from "@/lib/api/client";

export const createEmployee = (businessId: string, input: EmployeeInput) =>
  api.post(`/businesses/${encodeURIComponent(businessId)}/employees`, {
    schema: employeeSchema,
    body: input,
  });

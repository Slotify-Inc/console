import { employeeListSchema } from "@/features/employees/schemas/employee.schema";
import { api } from "@/lib/api/client";

export const getEmployees = (businessId: string, signal?: AbortSignal) =>
  api.get(`/businesses/${encodeURIComponent(businessId)}/employees`, {
    schema: employeeListSchema,
    signal,
  });

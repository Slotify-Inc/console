import { employeeSchema } from "@/features/employees/schemas/employee.schema";
import { api } from "@/lib/api/client";

export const restoreEmployee = (businessId: string, id: string) =>
  api.post(
    `/businesses/${encodeURIComponent(businessId)}/employees/${encodeURIComponent(id)}/restore`,
    { schema: employeeSchema },
  );

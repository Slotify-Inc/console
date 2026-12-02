import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { employeeKeys } from "@/features/employees/api/employee.keys";
import { getEmployees } from "@/features/employees/api/get-employees";

export const employeesQueryOptions = (businessId: string) =>
  queryOptions({
    queryKey: employeeKeys.list(businessId),
    queryFn: ({ signal }) => getEmployees(businessId, signal),
  });

export const useEmployees = (businessId: string) =>
  useSuspenseQuery(employeesQueryOptions(businessId));

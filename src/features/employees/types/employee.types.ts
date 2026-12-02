import type {
  employeeFormSchema,
  employeeSchema,
} from "@/features/employees/schemas/employee.schema";

export type Employee = typeof employeeSchema.Type;

export type EmployeeInput = Omit<Employee, "id">;

export type EmployeeFormValues = typeof employeeFormSchema.Type;

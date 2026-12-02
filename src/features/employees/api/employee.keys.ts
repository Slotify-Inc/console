export const employeeKeys = {
  all: ["employees"] as const,
  lists: () => [...employeeKeys.all, "list"] as const,
  list: (businessId: string) => [...employeeKeys.lists(), businessId] as const,
};

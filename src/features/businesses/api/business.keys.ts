export const businessKeys = {
  all: ["businesses"] as const,
  lists: () => [...businessKeys.all, "list"] as const,
  archived: () => [...businessKeys.all, "archived"] as const,
  detail: (id: string) => [...businessKeys.all, "detail", id] as const,
};

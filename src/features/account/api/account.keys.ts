export const accountKeys = {
  all: ["account"] as const,
  admins: () => [...accountKeys.all, "admins"] as const,
};

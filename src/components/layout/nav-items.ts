import { Building2Icon, LayoutDashboardIcon } from "lucide-react";

export const NAV_ITEMS = [
  { to: "/", label: "Tableau de bord", icon: LayoutDashboardIcon },
  { to: "/businesses", label: "Établissements", icon: Building2Icon },
] as const;

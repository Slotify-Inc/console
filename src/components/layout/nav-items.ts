import { CalendarDaysIcon, StoreIcon, LayoutDashboardIcon } from "lucide-react";

export const NAV_ITEMS = [
  { to: "/", label: "Tableau de bord", icon: LayoutDashboardIcon },
  { to: "/planning", label: "Planning", icon: CalendarDaysIcon },
  { to: "/businesses", label: "Business", icon: StoreIcon },
] as const;

import { CalendarDaysIcon, LayoutDashboardIcon, SettingsIcon, StoreIcon } from "lucide-react";

export const NAV_ITEMS = [
  { to: "/", label: "Tableau de bord", icon: LayoutDashboardIcon },
  { to: "/planning", label: "Planning", icon: CalendarDaysIcon },
  { to: "/businesses", label: "Business", icon: StoreIcon },
  { to: "/settings", label: "Paramètres", icon: SettingsIcon },
] as const;

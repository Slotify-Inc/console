import {
  CalendarDaysIcon,
  LandmarkIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  StoreIcon,
} from "lucide-react";

export const NAV_ITEMS = [
  { to: "/", label: "Tableau de bord", icon: LayoutDashboardIcon },
  { to: "/planning", label: "Planning", icon: CalendarDaysIcon },
  { to: "/accounting", label: "Comptabilité", icon: LandmarkIcon },
  { to: "/businesses", label: "Business", icon: StoreIcon },
  { to: "/settings", label: "Paramètres", icon: SettingsIcon },
] as const;

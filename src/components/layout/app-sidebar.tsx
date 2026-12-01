import { Link, useMatchRoute } from "@tanstack/react-router";
import { Logo, LogoSymbol } from "@/components/brand/logo";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import { UserMenu } from "@/components/layout/user-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import type { User } from "@/features/auth/types/auth.types";

export function AppSidebar({ user }: { user: User }) {
  const matchRoute = useMatchRoute();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link
          to="/"
          aria-label="Slotify, tableau de bord"
          onClick={() => setOpenMobile(false)}
          className="flex h-12 items-center px-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <span className="group-data-[collapsible=icon]:hidden">
            <Logo className="h-6 w-auto" />
          </span>
          <span className="hidden group-data-[collapsible=icon]:block">
            <LogoSymbol className="size-5" />
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="mb-1">Gestion</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              {NAV_ITEMS.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton
                    isActive={Boolean(matchRoute({ to: item.to, fuzzy: item.to !== "/" }))}
                    tooltip={item.label}
                    className="h-10 gap-3 rounded-lg px-3 text-[0.9375rem] transition-[background-color,color,width,height,padding] duration-150 data-active:bg-tint data-active:text-foreground [&_svg]:size-[1.125rem]"
                    render={<Link to={item.to} onClick={() => setOpenMobile(false)} />}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <UserMenu user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { LogoSymbol } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { User } from "@/features/auth/types/auth.types";

export const VIEWPORT_PAGE =
  "flex h-[calc(100dvh-3rem-env(safe-area-inset-top)-1rem-max(1rem,env(safe-area-inset-bottom)))] min-h-[28rem] flex-col md:h-[calc(100dvh-3.5rem-4rem)]";

export function AppShell({ user, children }: { user: User; children: ReactNode }) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar user={user} />
        <SidebarInset className="min-w-0">
          <header className="sticky top-0 z-30 box-content flex h-12 shrink-0 items-center gap-2 border-b bg-background/80 px-4 pt-[env(safe-area-inset-top)] backdrop-blur-xl backdrop-saturate-150 md:h-14 md:px-6">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-1 md:hidden data-vertical:h-4 data-vertical:self-center"
            />
            <Link to="/" aria-label="Slotify, tableau de bord" className="md:hidden">
              <LogoSymbol className="size-5" />
            </Link>
            <div className="ml-auto">
              <ThemeToggle />
            </div>
          </header>
          <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-6 md:py-8">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

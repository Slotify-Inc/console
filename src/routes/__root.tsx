import { TanStackDevtools } from "@tanstack/react-devtools";
import { ReactQueryDevtoolsPanel } from "@tanstack/react-query-devtools";
import { HeadContent, Outlet, Scripts, createRootRouteWithContext } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import type { ReactNode } from "react";
import { ThemeScript } from "@/components/layout/theme-script";
import { ThemeSync } from "@/components/layout/theme-sync";
import { PwaRegister } from "@/components/layout/pwa-register";
import { Toaster } from "@/components/ui/sonner";
import appCss from "@/styles/app.css?url";
import type { RouterContext } from "@/types/router-context.types";
import { env } from "@/lib/env";

const DESCRIPTION = "Console d’administration de Slotify, réservée à l’équipe.";

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1, viewport-fit=cover",
      },
      { title: "Slotify" },
      { name: "theme-color", content: "#111111" },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Slotify" },
      { property: "og:title", content: "Slotify · Console d’administration" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: env.VITE_SITE_URL },
      { property: "og:image", content: `${env.VITE_SITE_URL}/og-image.png` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Logo Slotify, console d’administration" },
      { property: "og:locale", content: "fr_FR" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
    ],
  }),
  shellComponent: RootDocument,
  component: RootLayout,
});

function RootLayout() {
  return (
    <>
      <ThemeSync />
      <PwaRegister />
      <Outlet />
      <Toaster position="bottom-right" />
    </>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    // ThemeScript sets the class and color-scheme of <html> before hydration.
    <html lang="fr" suppressHydrationWarning>
      <head>
        <ThemeScript />
        <HeadContent />
      </head>
      <body>
        {children}
        <TanStackDevtools
          config={{ position: "bottom-right" }}
          plugins={[
            {
              name: "TanStack Router",
              render: <TanStackRouterDevtoolsPanel />,
            },
            { name: "TanStack Query", render: <ReactQueryDevtoolsPanel /> },
          ]}
        />
        <Scripts />
      </body>
    </html>
  );
}

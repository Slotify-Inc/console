import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/app-shell";
import { meQueryOptions } from "@/features/auth/hooks/use-me";
import { getSessionExpiresAt } from "@/lib/auth/token-storage";

export const Route = createFileRoute("/_protected")({
  // The token lives in the browser: the guard can only run there.
  ssr: false,
  beforeLoad: async ({ context, location }) => {
    const user = await context.queryClient.ensureQueryData(meQueryOptions());
    if (user?.role !== "admin") {
      throw redirect({ to: "/login", search: { redirect: location.href } });
    }
    return { user, sessionExpiresAt: getSessionExpiresAt() };
  },
  component: ProtectedLayout,
});

function ProtectedLayout() {
  const { user } = Route.useRouteContext();
  return (
    <AppShell user={user}>
      <Outlet />
    </AppShell>
  );
}

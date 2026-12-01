import { createFileRoute, redirect } from "@tanstack/react-router";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { LoginForm } from "@/features/auth/components/login-form";
import { meQueryOptions } from "@/features/auth/hooks/use-me";
import { authSearchSchema } from "@/features/auth/schemas/auth-search.schema";

export const Route = createFileRoute("/login/")({
  validateSearch: authSearchSchema,
  ssr: false,
  beforeLoad: async ({ context, search }) => {
    const user = await context.queryClient.ensureQueryData(meQueryOptions());
    if (user?.role === "admin") {
      throw redirect({ href: search.redirect ?? "/" });
    }
  },
  head: () => ({ meta: [{ title: "Connexion · Slotify" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { redirect: redirectTo } = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <main className="relative flex min-h-svh items-center justify-center px-4 py-12">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="flex w-full max-w-sm flex-col gap-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <h1>
            <Logo className="h-9 w-auto" />
          </h1>
          <p className="text-muted-foreground">Console d’administration</p>
        </div>
        <div className="rounded-2xl border bg-card p-6">
          <LoginForm
            onSuccess={() =>
              void navigate({
                href: redirectTo ?? "/",
                replace: true,
              })
            }
          />
        </div>
      </div>
    </main>
  );
}

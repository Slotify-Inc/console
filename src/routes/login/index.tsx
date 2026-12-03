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
      <a
        href="https://github.com/arekkusuuu"
        target="_blank"
        rel="noreferrer"
        className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-3.5">
          <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8 0 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1 .9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3" />
        </svg>
        arekkusuuu
      </a>
    </main>
  );
}

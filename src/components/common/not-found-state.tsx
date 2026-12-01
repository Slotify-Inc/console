import { Link } from "@tanstack/react-router";
import { EmptyState } from "@/components/common/empty-state";
import { buttonVariants } from "@/components/ui/button";

export function NotFoundState() {
  return (
    <EmptyState
      title="Page introuvable"
      description="Cette page n’existe pas."
      action={
        <Link to="/" className={buttonVariants({ variant: "outline" })}>
          Retour à l’accueil
        </Link>
      }
    />
  );
}

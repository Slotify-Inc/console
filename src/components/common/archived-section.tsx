import { ArchiveRestoreIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type ArchivedItem = { id: string; name: string; description?: string };

type ArchivedSectionProps = {
  items: readonly ArchivedItem[];
  restoringId: string | undefined;
  onRestore: (item: ArchivedItem) => void;
};

export function ArchivedSection({ items, restoringId, onRestore }: ArchivedSectionProps) {
  if (items.length === 0) return null;

  return (
    <details className="group flex flex-col gap-2">
      <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 rounded-md px-1 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <ChevronRightIcon className="size-4 transition-transform group-open:rotate-90" />
        Archivés ({items.length})
      </summary>
      <ul className="mt-2 divide-y overflow-hidden rounded-2xl border bg-card">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-4 py-2.5 pr-2.5 pl-4">
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-muted-foreground">{item.name}</span>
              {item.description && (
                <span className="truncate text-sm text-muted-foreground/70">
                  {item.description}
                </span>
              )}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={restoringId !== undefined}
              onClick={() => onRestore(item)}
            >
              <ArchiveRestoreIcon data-icon="inline-start" />
              {restoringId === item.id ? "Restauration…" : "Restaurer"}
            </Button>
          </li>
        ))}
      </ul>
    </details>
  );
}

import { Badge } from "@/components/ui/badge";
import type { Service } from "@/features/catalog/types/catalog.types";
import { cn } from "@/lib/utils/cn";
import { formatDuration, formatPrice } from "@/lib/utils/format";
import type { ReactNode } from "react";

type ServiceRowProps = {
  service: Service;
  handle: ReactNode;
  onEdit: () => void;
};

export function ServiceRow({ service, handle, onEdit }: ServiceRowProps) {
  const duration = formatDuration(service.durationMinutes);

  return (
    <div className="flex items-center gap-1 py-1 pr-2 pl-1 sm:pl-4">
      {handle}
      <button
        type="button"
        onClick={onEdit}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-2 py-2 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-muted"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex min-w-0 items-center gap-2">
            <span className={cn("truncate text-sm", !service.visible && "text-muted-foreground")}>
              {service.name}
            </span>
            {!service.visible ? (
              <Badge variant="outline">Masquée</Badge>
            ) : (
              !service.bookable && <Badge variant="outline">Sur demande</Badge>
            )}
          </span>
          <span className="truncate text-xs text-muted-foreground">
            <span className="font-mono tabular-nums sm:hidden">{duration}</span>
            {service.description && (
              <>
                <span aria-hidden className="sm:hidden">
                  {" · "}
                </span>
                {service.description}
              </>
            )}
          </span>
        </span>
        <span className="shrink-0 font-mono text-sm text-muted-foreground tabular-nums max-sm:hidden">
          {duration}
        </span>
        <span className="shrink-0 text-right font-mono text-sm tabular-nums sm:w-24">
          {formatPrice(service.priceCents)}
        </span>
      </button>
    </div>
  );
}

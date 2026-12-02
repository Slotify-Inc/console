import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { Catalog, Service } from "@/features/catalog/types/catalog.types";

type ServicesPickerProps = {
  catalog: Catalog;
  value: readonly string[];
  onChange: (ids: string[]) => void;
};

export function ServicesPicker({ catalog, value, onChange }: ServicesPickerProps) {
  const groups = [
    ...catalog.categories.map((section) => ({
      key: section.id,
      label: section.name,
      services: section.services,
    })),
    ...(catalog.uncategorized.length > 0
      ? [
          {
            key: "none",
            label: catalog.categories.length > 0 ? "Autres" : "",
            services: catalog.uncategorized,
          },
        ]
      : []),
  ].filter((group) => group.services.length > 0);

  if (groups.length === 0)
    return <p className="text-sm text-muted-foreground">Aucune prestation dans le catalogue.</p>;

  const toggle = (services: readonly Service[], checked: boolean) => {
    const ids = services.map((service) => service.id);
    onChange(checked ? [...new Set([...value, ...ids])] : value.filter((id) => !ids.includes(id)));
  };

  return (
    <div className="flex max-h-[min(18rem,40dvh)] flex-col divide-y overflow-y-auto overscroll-contain rounded-xl border">
      {groups.map((group) => {
        const allChecked = group.services.every((service) => value.includes(service.id));
        return (
          <div key={group.key} className="flex flex-col py-1">
            {(group.label || groups.length > 1 || group.services.length > 1) && (
              <div className="flex items-center justify-between gap-2 pr-1 pl-3">
                <span className="truncate text-xs font-medium text-muted-foreground">
                  {group.label}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => toggle(group.services, !allChecked)}
                >
                  {allChecked ? "Tout décocher" : "Tout cocher"}
                </Button>
              </div>
            )}
            {group.services.map((service) => (
              <label
                key={service.id}
                className="flex min-h-9 cursor-pointer items-center gap-3 px-3 py-1.5 text-sm hover:bg-muted pointer-coarse:min-h-11"
              >
                <Checkbox
                  checked={value.includes(service.id)}
                  onCheckedChange={(checked) => toggle([service], checked)}
                  className="data-checked:border-foreground data-checked:bg-foreground data-checked:text-background dark:data-checked:bg-foreground"
                />
                <span className="truncate">{service.name}</span>
              </label>
            ))}
          </div>
        );
      })}
    </div>
  );
}

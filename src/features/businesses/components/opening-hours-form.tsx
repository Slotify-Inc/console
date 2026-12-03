import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Schema } from "effect";
import { cn } from "cn";
import { CopyIcon, PlusIcon, XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { TIMES, TimeSelect, toTime } from "@/features/businesses/components/time-select";
import { useSaveBusinessSettings } from "@/features/businesses/hooks/use-save-business-settings";
import { openingHoursFormSchema, toMinutes } from "@/features/businesses/schemas/business.schema";
import type { Business, OpeningHours, TimeRange } from "@/features/businesses/types/business.types";
import { getErrorMessage } from "@/lib/api/api-error";

const resolver = standardSchemaResolver(Schema.toStandardSchemaV1(openingHoursFormSchema));

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const LAST_MINUTE = toMinutes(TIMES.at(-1)!);

const nextRange = (ranges: readonly TimeRange[]): TimeRange | undefined => {
  const last = ranges.at(-1);
  if (!last) return { start: "09:00", end: "18:00" };
  const start = toMinutes(last.end) + 60;
  if (!last.end || start + 60 > LAST_MINUTE) return undefined;
  return { start: toTime(start), end: toTime(start + 60) };
};

const fitEnd = (range: TimeRange): TimeRange =>
  toMinutes(range.start) < toMinutes(range.end)
    ? range
    : { ...range, end: toTime(Math.min(toMinutes(range.start) + 60, LAST_MINUTE)) };

export function OpeningHoursForm({ business }: { business: Business }) {
  const saveSettings = useSaveBusinessSettings(business.id);

  return (
    <OpeningHoursEditor
      openingHours={business.openingHours}
      pending={saveSettings.isPending}
      error={saveSettings.error}
      onReset={saveSettings.reset}
      onSave={(openingHours) =>
        saveSettings
          .mutateAsync({
            timezone: business.timezone,
            slotInterval: business.slotInterval,
            openingHours,
          })
          .then((saved) => {
            toast.success("Horaires enregistrés", { description: saved.name });
            return saved.openingHours;
          })
      }
      note={
        <>
          Les pauses sont les intervalles entre deux plages. Un créneau toutes les{" "}
          <span className="font-mono tabular-nums">{business.slotInterval}</span> min, fuseau{" "}
          {business.timezone}.
        </>
      }
    />
  );
}

type OpeningHoursEditorProps = {
  openingHours: OpeningHours;
  note: ReactNode;
  pending: boolean;
  error: Error | null;
  onSave: (openingHours: OpeningHours) => Promise<OpeningHours>;
  onReset: () => void;
  changed?: boolean;
};

export function OpeningHoursEditor({
  openingHours,
  note,
  pending,
  error,
  onSave,
  onReset,
  changed = false,
}: OpeningHoursEditorProps) {
  const form = useForm({
    resolver,
    mode: "onChange",
    defaultValues: { openingHours },
  });
  const isDirty = form.formState.isDirty || changed;
  const { isValid } = form.formState;

  const copyToOpenDays = (day: number) => {
    const hours = form.getValues("openingHours");
    form.setValue(
      "openingHours",
      hours.map((ranges) => (ranges.length > 0 ? hours[day]! : ranges)),
      { shouldDirty: true, shouldValidate: true },
    );
  };

  const reset = () => {
    form.reset();
    onReset();
  };

  const onSubmit = form.handleSubmit((values) =>
    onSave(values.openingHours).then(
      (saved) => form.reset({ openingHours: saved }),
      () => undefined,
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex max-h-full min-h-0 flex-col">
      <Card className="min-h-0 gap-0 rounded-2xl py-0">
        <CardContent className="flex min-h-0 flex-col divide-y overflow-y-auto overscroll-contain px-0">
          {DAYS.map((label, day) => (
            <Controller
              key={label}
              name={`openingHours.${day}`}
              control={form.control}
              render={({ field, fieldState }) => {
                const ranges = field.value;
                const next = nextRange(ranges);
                const switchId = `day-${day}`;
                const setRange = (index: number, patch: Partial<TimeRange>) =>
                  field.onChange(
                    ranges
                      .map((range, i) => (i === index ? fitEnd({ ...range, ...patch }) : range))
                      .sort((a, b) => a.start.localeCompare(b.start)),
                  );

                return (
                  <div
                    className={cn(
                      "grid gap-3 px-4 py-3 sm:grid-cols-[10rem_1fr] sm:px-6 sm:py-3.5",
                      ranges.length === 0 && "grid-cols-[1fr_auto]",
                    )}
                  >
                    <div className="flex h-9 items-center gap-3">
                      <Switch
                        id={switchId}
                        className="data-checked:bg-foreground"
                        checked={ranges.length > 0}
                        onCheckedChange={(checked) =>
                          field.onChange(checked ? [{ start: "09:00", end: "18:00" }] : [])
                        }
                      />
                      <label htmlFor={switchId} className="flex-1 text-sm font-medium select-none">
                        {label}
                      </label>
                    </div>

                    {ranges.length > 0 ? (
                      <div className="flex flex-col gap-2">
                        {ranges.map((range, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <TimeSelect
                              value={range.start}
                              label={`${label}, début de la plage ${index + 1}`}
                              invalid={fieldState.invalid}
                              onChange={(start) => setRange(index, { start })}
                            />
                            <span aria-hidden className="text-muted-foreground">
                              –
                            </span>
                            <TimeSelect
                              value={range.end}
                              after={range.start}
                              label={`${label}, fin de la plage ${index + 1}`}
                              invalid={fieldState.invalid}
                              onChange={(end) => setRange(index, { end })}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Supprimer la plage ${index + 1} du ${label.toLowerCase()}`}
                              onClick={() => field.onChange(ranges.filter((_, i) => i !== index))}
                            >
                              <XIcon />
                            </Button>
                          </div>
                        ))}
                        <FieldError errors={[fieldState.error]} />
                        <div className="-ml-2 flex flex-wrap gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={!next}
                            onClick={() => next && field.onChange([...ranges, next])}
                          >
                            <PlusIcon data-icon="inline-start" />
                            Ajouter une plage
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={fieldState.invalid}
                            onClick={() => copyToOpenDays(day)}
                          >
                            <CopyIcon data-icon="inline-start" />
                            Copier sur les jours ouverts
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="flex h-9 items-center text-sm text-muted-foreground">Fermé</p>
                    )}
                  </div>
                );
              }}
            />
          ))}
        </CardContent>

        <CardFooter className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t px-4 py-3.5 sm:px-6">
          <p className="text-sm text-muted-foreground max-sm:text-xs">{note}</p>
          <div className="flex gap-2 max-sm:w-full max-sm:*:flex-1">
            <Button type="button" variant="outline" disabled={!isDirty || pending} onClick={reset}>
              Annuler
            </Button>
            <Button type="submit" disabled={!isDirty || !isValid || pending}>
              {pending ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </div>
          {error && <FieldError className="w-full">{getErrorMessage(error)}</FieldError>}
        </CardFooter>
      </Card>
    </form>
  );
}

import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Schema } from "effect";
import { CopyIcon, PlusIcon, XIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useSaveBusinessSettings } from "@/features/businesses/hooks/use-save-business-settings";
import { openingHoursFormSchema, toMinutes } from "@/features/businesses/schemas/business.schema";
import type { Business, TimeRange } from "@/features/businesses/types/business.types";
import { getErrorMessage } from "@/lib/api/api-error";

const resolver = standardSchemaResolver(Schema.toStandardSchemaV1(openingHoursFormSchema));

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const SLOT_INTERVALS = [5, 10, 15, 20, 30, 60] as const;
const LAST_MINUTE = 23 * 60 + 59;

const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

const nextRange = (ranges: readonly TimeRange[]): TimeRange | undefined => {
  const last = ranges.at(-1);
  if (!last) return { start: "09:00", end: "18:00" };
  const start = toMinutes(last.end) + 60;
  if (!last.end || start + 60 > LAST_MINUTE) return undefined;
  return { start: toTime(start), end: toTime(start + 60) };
};

export function OpeningHoursForm({ business }: { business: Business }) {
  const saveSettings = useSaveBusinessSettings(business.id);
  const form = useForm({
    resolver,
    mode: "onChange",
    defaultValues: { slotInterval: business.slotInterval, openingHours: business.openingHours },
  });
  const { isDirty, isValid } = form.formState;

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
    saveSettings.reset();
  };

  const onSubmit = form.handleSubmit((values) =>
    saveSettings.mutate(
      { timezone: business.timezone, ...values },
      {
        onSuccess: (saved) => {
          form.reset({ slotInterval: saved.slotInterval, openingHours: saved.openingHours });
          toast.success("Horaires enregistrés", { description: saved.name });
        },
      },
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <Card className="gap-0 rounded-2xl py-0">
        <CardContent className="flex flex-col divide-y px-0">
          <Controller
            name="slotInterval"
            control={form.control}
            render={({ field }) => (
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
                <span id="slot-interval-label" className="text-sm font-medium">
                  Un créneau toutes les
                </span>
                <div
                  role="group"
                  aria-labelledby="slot-interval-label"
                  className="flex flex-wrap rounded-lg bg-muted p-0.5"
                >
                  {SLOT_INTERVALS.map((interval) => (
                    <Button
                      key={interval}
                      type="button"
                      size="sm"
                      variant={field.value === interval ? "outline" : "ghost"}
                      aria-pressed={field.value === interval}
                      className="font-mono tabular-nums aria-pressed:bg-background"
                      onClick={() => field.onChange(interval)}
                    >
                      {interval} min
                    </Button>
                  ))}
                </div>
              </div>
            )}
          />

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
                    ranges.map((range, i) => (i === index ? { ...range, ...patch } : range)),
                  );

                return (
                  <div className="grid gap-3 px-4 py-3.5 sm:grid-cols-[10rem_1fr] sm:px-6">
                    <div className="flex h-9 items-center gap-3">
                      <Switch
                        id={switchId}
                        className="data-checked:bg-foreground"
                        checked={ranges.length > 0}
                        onCheckedChange={(checked) =>
                          field.onChange(checked ? [{ start: "09:00", end: "18:00" }] : [])
                        }
                      />
                      <label htmlFor={switchId} className="text-sm font-medium select-none">
                        {label}
                      </label>
                    </div>

                    {ranges.length > 0 ? (
                      <div className="flex flex-col gap-2">
                        {ranges.map((range, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <Input
                              type="time"
                              value={range.start}
                              aria-label={`${label}, début de la plage ${index + 1}`}
                              aria-invalid={fieldState.invalid}
                              className="w-28 font-mono tabular-nums"
                              onChange={(event) => setRange(index, { start: event.target.value })}
                            />
                            <span aria-hidden className="text-muted-foreground">
                              –
                            </span>
                            <Input
                              type="time"
                              value={range.end}
                              aria-label={`${label}, fin de la plage ${index + 1}`}
                              aria-invalid={fieldState.invalid}
                              className="w-28 font-mono tabular-nums"
                              onChange={(event) => setRange(index, { end: event.target.value })}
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

        <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3.5 sm:px-6">
          <p className="text-sm text-muted-foreground">
            Les pauses sont les intervalles entre deux plages. Fuseau horaire : {business.timezone}.
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={!isDirty || saveSettings.isPending}
              onClick={reset}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={!isDirty || !isValid || saveSettings.isPending}>
              {saveSettings.isPending ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </div>
          {saveSettings.isError && (
            <FieldError className="w-full">{getErrorMessage(saveSettings.error)}</FieldError>
          )}
        </CardFooter>
      </Card>
    </form>
  );
}

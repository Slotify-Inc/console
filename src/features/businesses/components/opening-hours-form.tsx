import { CopyIcon, PlusIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useSaveBusinessSettings } from "@/features/businesses/hooks/use-save-business-settings";
import type { Business, TimeRange } from "@/features/businesses/types/business.types";
import { getErrorMessage } from "@/lib/api/api-error";

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const SLOT_INTERVALS = [5, 10, 15, 20, 30, 60] as const;
const LAST_MINUTE = 23 * 60 + 59;

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

const dayError = (ranges: readonly TimeRange[]) => {
  for (const [i, range] of ranges.entries()) {
    if (!range.start || !range.end) return "Heure manquante";
    if (toMinutes(range.start) >= toMinutes(range.end)) return "La fin doit être après le début";
    const previous = ranges[i - 1];
    if (previous && toMinutes(previous.end) > toMinutes(range.start))
      return "Les plages se chevauchent ou ne sont pas dans l'ordre";
  }
  return undefined;
};

const nextRange = (ranges: readonly TimeRange[]): TimeRange | undefined => {
  const last = ranges.at(-1);
  if (!last) return { start: "09:00", end: "18:00" };
  const start = toMinutes(last.end) + 60;
  if (!last.end || start + 60 > LAST_MINUTE) return undefined;
  return { start: toTime(start), end: toTime(start + 60) };
};

export function OpeningHoursForm({ business }: { business: Business }) {
  const [hours, setHours] = useState(business.openingHours);
  const [slotInterval, setSlotInterval] = useState(business.slotInterval);
  const saveSettings = useSaveBusinessSettings(business.id);

  const errors = hours.map(dayError);
  const isDirty =
    slotInterval !== business.slotInterval ||
    JSON.stringify(hours) !== JSON.stringify(business.openingHours);

  const setDay = (day: number, ranges: readonly TimeRange[]) =>
    setHours(hours.map((current, i) => (i === day ? ranges : current)));
  const setRange = (day: number, index: number, patch: Partial<TimeRange>) =>
    setDay(
      day,
      hours[day]!.map((range, i) => (i === index ? { ...range, ...patch } : range)),
    );
  const copyToOpenDays = (day: number) =>
    setHours(hours.map((ranges) => (ranges.length > 0 ? hours[day]! : ranges)));

  const reset = () => {
    setHours(business.openingHours);
    setSlotInterval(business.slotInterval);
    saveSettings.reset();
  };

  const save = () =>
    saveSettings.mutate(
      { timezone: business.timezone, slotInterval, openingHours: hours },
      { onSuccess: () => toast.success("Horaires enregistrés", { description: business.name }) },
    );

  return (
    <Card className="gap-0 rounded-2xl py-0">
      <CardContent className="flex flex-col divide-y px-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <span id="slot-interval-label" className="text-sm font-medium">
            Un créneau toutes les
          </span>
          <div
            role="group"
            aria-labelledby="slot-interval-label"
            className="inline-flex rounded-lg bg-muted p-0.5"
          >
            {SLOT_INTERVALS.map((interval) => (
              <Button
                key={interval}
                type="button"
                size="sm"
                variant={slotInterval === interval ? "outline" : "ghost"}
                aria-pressed={slotInterval === interval}
                className="min-w-16 aria-pressed:bg-background aria-pressed:shadow-xs"
                onClick={() => setSlotInterval(interval)}
              >
                {interval} min
              </Button>
            ))}
          </div>
        </div>

        {DAYS.map((label, day) => {
          const ranges = hours[day]!;
          const isOpen = ranges.length > 0;
          const next = nextRange(ranges);
          const switchId = `day-${day}`;

          return (
            <div key={label} className="grid gap-3 px-4 py-3.5 sm:grid-cols-[10rem_1fr] sm:px-6">
              <div className="flex h-9 items-center gap-3">
                <Switch
                  id={switchId}
                  className="data-checked:bg-foreground"
                  checked={isOpen}
                  onCheckedChange={(checked) =>
                    setDay(day, checked ? [{ start: "09:00", end: "18:00" }] : [])
                  }
                />
                <label htmlFor={switchId} className="text-sm font-medium select-none">
                  {label}
                </label>
              </div>

              {isOpen ? (
                <div className="flex flex-col gap-2">
                  {ranges.map((range, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        type="time"
                        value={range.start}
                        aria-label={`${label}, début de la plage ${index + 1}`}
                        aria-invalid={errors[day] !== undefined}
                        className="w-28 font-mono tabular-nums"
                        onChange={(event) => setRange(day, index, { start: event.target.value })}
                      />
                      <span aria-hidden className="text-muted-foreground">
                        –
                      </span>
                      <Input
                        type="time"
                        value={range.end}
                        aria-label={`${label}, fin de la plage ${index + 1}`}
                        aria-invalid={errors[day] !== undefined}
                        className="w-28 font-mono tabular-nums"
                        onChange={(event) => setRange(day, index, { end: event.target.value })}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Supprimer la plage ${index + 1} du ${label.toLowerCase()}`}
                        onClick={() =>
                          setDay(
                            day,
                            ranges.filter((_, i) => i !== index),
                          )
                        }
                      >
                        <XIcon />
                      </Button>
                    </div>
                  ))}
                  {errors[day] && <FieldError>{errors[day]}</FieldError>}
                  <div className="-ml-2 flex flex-wrap gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={!next}
                      onClick={() => next && setDay(day, [...ranges, next])}
                    >
                      <PlusIcon data-icon="inline-start" />
                      Ajouter une plage
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={errors[day] !== undefined}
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
        })}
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
          <Button
            type="button"
            disabled={!isDirty || errors.some(Boolean) || saveSettings.isPending}
            onClick={save}
          >
            {saveSettings.isPending ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </div>
        {saveSettings.isError && (
          <FieldError className="w-full">{getErrorMessage(saveSettings.error)}</FieldError>
        )}
      </CardFooter>
    </Card>
  );
}

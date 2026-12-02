import { format, parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { fr } from "react-day-picker/locale";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDate } from "@/features/planning/utils/planning.utils";

export const MAX_RANGE_NIGHTS = 62;

const toDay = (date: string) => parseISO(date);
const fromDay = (day: Date) => format(day, "yyyy-MM-dd");

function Trigger({ id, invalid, label }: { id: string; invalid: boolean; label: string }) {
  return (
    <PopoverTrigger
      render={
        <Button
          id={id}
          type="button"
          variant="outline"
          aria-invalid={invalid}
          className="w-full justify-start font-normal"
        />
      }
    >
      <CalendarIcon data-icon="inline-start" className="text-muted-foreground" />
      <span className="truncate first-letter:uppercase">{label}</span>
    </PopoverTrigger>
  );
}

type DatePickerProps = {
  id: string;
  value: string;
  onChange: (date: string) => void;
  invalid?: boolean;
};

export function DatePicker({ id, value, onChange, invalid = false }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Trigger
        id={id}
        invalid={invalid}
        label={formatDate(value, {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      />
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          locale={fr}
          required
          selected={toDay(value)}
          defaultMonth={toDay(value)}
          onSelect={(day) => {
            onChange(fromDay(day));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

type DateRangePickerProps = {
  id: string;
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
  invalid?: boolean;
};

export function DateRangePicker({ id, from, to, onChange, invalid = false }: DateRangePickerProps) {
  const label =
    from === to
      ? formatDate(from, { weekday: "long", day: "numeric", month: "long", year: "numeric" })
      : `du ${formatDate(from, { weekday: "short", day: "numeric", month: "short" })} au ${formatDate(to, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}`;
  return (
    <Popover>
      <Trigger id={id} invalid={invalid} label={label} />
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="range"
          locale={fr}
          required
          max={MAX_RANGE_NIGHTS}
          selected={{ from: toDay(from), to: toDay(to) }}
          defaultMonth={toDay(from)}
          onSelect={(range) => {
            if (range.from) onChange(fromDay(range.from), fromDay(range.to ?? range.from));
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

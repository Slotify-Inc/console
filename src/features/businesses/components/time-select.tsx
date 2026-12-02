import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export const TIMES = Array.from({ length: 96 }, (_, i) => toTime(i * 15));

type TimeSelectProps = {
  value: string;
  onChange: (value: string) => void;
  after?: string;
  label: string;
  invalid?: boolean;
};

export function TimeSelect({ value, onChange, after, label, invalid }: TimeSelectProps) {
  const options = (TIMES.includes(value) ? TIMES : [...TIMES, value].sort()).filter(
    (time) => !after || time > after || time === value,
  );

  return (
    <Select value={value} onValueChange={(next) => next && onChange(next)}>
      <SelectTrigger
        aria-label={label}
        aria-invalid={invalid}
        className="w-24 font-mono tabular-nums"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start" className="max-h-64 min-w-24">
        {options.map((time) => (
          <SelectItem key={time} value={time} className="font-mono tabular-nums">
            {time}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

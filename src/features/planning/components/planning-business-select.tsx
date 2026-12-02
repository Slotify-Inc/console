import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { BusinessLite } from "@/features/businesses/types/business.types";

type PlanningBusinessSelectProps = {
  businesses: readonly BusinessLite[];
  value: string;
  onChange: (id: string) => void;
};

export function PlanningBusinessSelect({
  businesses,
  value,
  onChange,
}: PlanningBusinessSelectProps) {
  const items = businesses.map(({ id, name }) => ({ value: id, label: name }));
  return (
    <Select items={items} value={value} onValueChange={(next) => next && onChange(next)}>
      <SelectTrigger aria-label="Business" className="min-w-52 max-sm:w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="end">
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

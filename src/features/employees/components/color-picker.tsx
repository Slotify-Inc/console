import { CheckIcon, PlusIcon } from "lucide-react";
import { EMPLOYEE_COLORS } from "@/features/employees/schemas/employee.schema";
import { cn } from "@/lib/utils/cn";

type ColorPickerProps = {
  id: string;
  value: string;
  onChange: (color: string) => void;
};

export function ColorPicker({ id, value, onChange }: ColorPickerProps) {
  const custom = !EMPLOYEE_COLORS.includes(value);
  const swatches = custom ? [...EMPLOYEE_COLORS, value] : EMPLOYEE_COLORS;

  return (
    <div id={id} role="radiogroup" aria-label="Couleur" className="flex flex-wrap gap-1">
      {swatches.map((color) => (
        <button
          key={color}
          type="button"
          role="radio"
          aria-checked={color === value}
          aria-label={color}
          onClick={() => onChange(color)}
          className="flex size-8 items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:size-11"
        >
          <span
            className={cn(
              "flex size-6 items-center justify-center rounded-full text-white ring-offset-2 ring-offset-background",
              color === value && "ring-2 ring-foreground",
            )}
            style={{ backgroundColor: color }}
          >
            {color === value && <CheckIcon className="size-3.5" />}
          </span>
        </button>
      ))}
      <label className="relative flex size-8 cursor-pointer items-center justify-center rounded-full has-focus-visible:ring-3 has-focus-visible:ring-ring/50 pointer-coarse:size-11">
        <span className="flex size-6 items-center justify-center rounded-full border border-dashed text-muted-foreground">
          <PlusIcon className="size-3.5" />
        </span>
        <input
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value.toLowerCase())}
          aria-label="Autre couleur"
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>
    </div>
  );
}

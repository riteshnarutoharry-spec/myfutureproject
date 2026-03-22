"use client";

import { ToggleGroup, ToggleGroupItem } from "@app/components/ui/toggle-group";
import { Control, useController, useForm } from "react-hook-form";

export type AppSelectionProps = {
  options: { label: string; value: string }[];
  label?: string;
  select?: string;
  onSelectChange?: (val: string) => void;
  name?: string;
  control?: Control<any>;
  required?: boolean;
  disabled?: boolean;
};

export function AppSelection({
  options,
  label,
  select,
  onSelectChange,
  name,
  control,
  required = false,
  disabled = false
}: AppSelectionProps) {
  const dummyControl = useForm().control;

  const controller = useController({
    name: name || "__dummy__",
    control: control ?? dummyControl,
    rules: {
      required: required ? `${label || "Selection"} is required` : false,
    },
  });

  const isUsingRHF = !!(control && name);

  // ✅ No default, start empty
  const value = isUsingRHF ? String(controller.field.value) : select;
  const error = isUsingRHF ? controller.fieldState?.error?.message : "";

  const handleChange = (val: string | undefined) => {
    if (!val) return; // 🚫 prevent deselect
    if (isUsingRHF) {
      controller.field.onChange(val);
    } else {
      onSelectChange?.(val);
    }
  };

  return (
    <div className="my-2 w-full">
      {label && (
        <div className="mx-2 mb-1 text-sm font-medium">
          {label}
          {required && <span className="text-destructive ml-0.5">*</span>}
        </div>
      )}

      {/* <ToggleGroup type="single" value={value} onValueChange={handleChange} disabled={true}> */}
      <ToggleGroup type="single" value={value} onValueChange={handleChange} disabled={disabled}>
        {options.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            className="data-[state=on]:font-semibold"
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  );
}

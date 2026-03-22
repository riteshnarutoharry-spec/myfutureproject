"use client";

import { Checkbox } from "@app/components/ui/checkbox";
import { Label } from "@app/components/ui/label";
import { cn } from "@app/lib/utils";
import { Control, useController, useForm } from "react-hook-form";

type AppCheckboxProps = {
  label?: string;
  value?: boolean;
  setValue?: (val: boolean) => void;
  disabled?: boolean;
  name?: string;
  control?: Control<any>;
  required?: boolean;
  className?: string;
};

export function AppCheckbox({
  label = "",
  value = false,
  setValue,
  disabled = false,
  name,
  control,
  required = false,
  className,
}: AppCheckboxProps) {
  const dummyControl = useForm().control;

  const controller = useController({
    name: name || "__dummy__",
    control: control ?? dummyControl,
    rules: {
      required: required ? `${label || "Checkbox"} is required` : false,
    },
  });

  const isUsingRHF = !!(control && name);

  const checked = isUsingRHF ? !!controller.field.value : !!value;
  const error = isUsingRHF ? controller.fieldState?.error?.message : "";

  const handleChange = (checked: boolean | "indeterminate") => {
    const actualVal = checked === true;
    if (isUsingRHF) {
      controller.field.onChange(actualVal);
    } else {
      setValue?.(actualVal);
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <Checkbox
          id={label}
          checked={checked}
          disabled={disabled}
          onCheckedChange={handleChange}
          className={cn(className)}

        />
        <Label
          className={cn(
            "text-xs text-foreground",
            checked && "font-bold", // semibold when checked
            disabled && "text-disabled"
          )}
          htmlFor={label}
        >
          {label}
          {required && <span className="text-destructive ml-0.5">*</span>}
        </Label>
      </div>

      {error && <p className="ml-5 text-sm text-destructive">{error}</p>}
    </div>
  );
}

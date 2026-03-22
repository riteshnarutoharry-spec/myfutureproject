"use client";

import { Label } from "@app/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@app/components/ui/radio-group";
import { cn } from "@app/lib/utils";
import { Control, useController, useForm } from "react-hook-form";
import * as React from "react";
import z from "zod";
import { useEffect } from "react";

type Option = {
  label: string;
  value: string | number;
  selected?: boolean;
  disabled?: boolean;
};

type RadioGroupProps<T extends z.ZodTypeAny> = {
  label?: string;
  options: Option[];
  name?: string;
  control?: Control<any>;
  required?: boolean;
  vertical?: boolean | "auto";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  // list of option values that should be disabled (doesn't affect other usages)
  disabledOptions?: Array<string | number>;
  value?: string; // uncontrolled
  onChange?: (val: string) => void; // uncontrolled
  lable?: string;
};

export function AppRadioGroup<T extends z.ZodTypeAny>({
  label,
  options,
  name,
  control,
  required = false,
  vertical = "auto",
  size = "md",
  disabled = false,
  value: propValue,
  onChange,
  disabledOptions,
  lable,
}: RadioGroupProps<T>) {
  const dummyControl = useForm().control;

  const controller = useController({
    name: name || "__dummy__",
    control: control ?? dummyControl,
    rules: {
      required: required ? `${label || "Radio group"} is required` : false,
    },
  });

  const isUsingRHF = !!(control && name);

  const [localValue, setLocalValue] = React.useState(
    propValue !== undefined ? String(propValue) : ""
  );

  useEffect(() => {
    if (!isUsingRHF && propValue !== undefined) {
      setLocalValue(String(propValue));
    }
  }, [propValue, isUsingRHF]);

  // Ensure checkedValue is always a string for comparison
  const checkedValue = isUsingRHF
    ? controller.field.value !== undefined
      ? String(controller.field.value)
      : ""
    : localValue;

  const handleChange = (val: string) => {
    if (isUsingRHF) {
      // convert string back to number if original option was a number
      const originalOption = options.find((o) => String(o.value) === val);
      controller.field.onChange(originalOption?.value ?? val);
    } else {
      setLocalValue(val);
      onChange?.(val);
    }
  };

  const error = isUsingRHF ? controller.fieldState?.error?.message : "";

  const sizeClasses = {
    sm: { radio: "h-3 w-3", label: "text-xs" },
    md: { radio: "h-4 w-4", label: "text-sm" },
    lg: { radio: "h-5 w-5", label: "text-base" },
  };

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <div className="text-sm font-semibold mb-2">
          {label}
          {required && <span className="text-destructive ml-0.5">*</span>}
        </div>
      )}

      <RadioGroup
        {...(isUsingRHF ? controller.field : {})}
        value={isUsingRHF ? String(controller.field.value ?? "") : localValue}
        onValueChange={handleChange}
        disabled={disabled}
        className={cn(
          "gap-2",
          vertical === true
            ? "flex flex-col"
            : vertical === false
              ? "flex flex-row flex-wrap gap-4"
              : "flex flex-row flex-wrap gap-6 sm:flex-row sm:gap-6"
        )}
      >
        {options.map((option) => {
          const isOptionDisabled =
            disabled ||
            (Array.isArray(disabledOptions) &&
              disabledOptions.some((d) => String(d) === String(option.value)));

          return (
            <div className="flex items-center gap-3" key={option.value}>
              <RadioGroupItem
                value={String(option.value)}
                id={`${name}-${option.value}`}
                disabled={isOptionDisabled || option?.disabled}
                className={cn(
                  "border-disabled text-selectedBorder border-2 data-[state=checked]:border-selectedBorder",
                  sizeClasses[size].radio
                )}
              />
              <Label
                className={cn(
                  isOptionDisabled ? "text-disabled" : "text-foreground",
                  // disabled ? "text-disabled" : "text-foreground",
                  sizeClasses[size].label,
                  checkedValue === String(option.value) && "font-semibold"
                )}
                htmlFor={`${name}-${option.value}`}
              >
                {option.label}
              </Label>
            </div>
          );
        })}
      </RadioGroup>

      {error && <p className="ml-1 text-sm text-destructive">{error}</p>}
    </div>
  );
}

import { Label } from "@app/components/ui/label";
import {
  RadioGroup,
  RadioGroupItem,
} from "@app/components/ui/radio-group";
import { z } from "zod";
import { cn } from "@app/lib/utils";

type Option = {
  label: string;
  value: string;
};

type RadioGroupProps<T extends z.ZodTypeAny> = {
  lable?: string;
  options: Option[];
  value?: string;
  setSelectedValue?: (value: string) => void;
  disabled?: boolean;
  hideShowColumns?: () => void;
};

export function CommonRadioGroup<T extends z.ZodTypeAny>({
  lable,
  options,
  value,
  setSelectedValue,
  disabled = false,
  hideShowColumns,
}: RadioGroupProps<T>) {
  return (
    <>
      <div className="text-sm font-medium mb-2">{lable}</div>
      <RadioGroup
        value={value}
        onValueChange={() => {}}
        disabled={disabled}
        className="flex flex-row gap-9"
      >
        {options.map((option) => (
          <div
            className="flex items-center gap-3"
            key={option.value}
            onClick={() => {
              if (value === option.value) {
                setSelectedValue?.("");
              } else {
                setSelectedValue?.(option.value);
              }
            }}
          >
            <RadioGroupItem
              value={option.value}
              id={option.value}
              className="border-disabled text-selectedBorder border-2 data-[state=checked]:border-selectedBorder"
            />
            <Label
              className={cn(disabled ? "text-disabled" : "text-foreground")}
              htmlFor={option.value}
            >
              {option.label}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </>
  );
}

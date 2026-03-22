"use client";
import * as React from "react";
import { cn } from "@app/lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@app/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@app/components/ui/popover";
import { Assets } from "@app/components/assets";
import { useController, Control, useForm } from "react-hook-form";
import { Button } from "@app/components/ui/button";
import { useMemo } from "react";

type Option = {
  value: string | number;
  label: string;
  isDisabled?: boolean;
};

type AppSelectProps = {
  label?: string;
  options: Option[];
  value?: string;
  setValue?: ((val: any) => void);
  name?: string;
  control?: Control<any>;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  searchEnable?: boolean;
  className?: string;
  height?: number;
  width?: number | string;
  disableFloatingPlaceholder?: boolean;
  searchValue?: string;
  setSearchValue?: (val: string) => void;
  showContent?: any;
};

export default function AppDropDown({
  label,
  options,
  value,
  setValue,
  name,
  control,
  placeholder = "Select option...",
  disabled = false,
  required = false,
  searchEnable = true,
  className,
  height,
  width,
  disableFloatingPlaceholder,
  searchValue,
  setSearchValue,
  showContent = null,
}: AppSelectProps) {
  const [open, setOpen] = React.useState(false);

  const dummyControl = useForm().control;
  const rhf = useController({
    name: name || "__dummy__",
    control: control ?? dummyControl,
  });

  const isUsingRHF = !!(control && name);

  const selectedValue: any = (isUsingRHF ? rhf.field.value : value) ?? "";

  const [tempValue, setTempValue] = React.useState<any>("");

  React.useEffect(() => {
    if (open) {
      setTempValue(selectedValue);
    }
  }, [open, selectedValue]);

  const error = isUsingRHF ? rhf.fieldState?.error?.message ?? "" : "";

  const handleSelect = (currentValue: string | number) => {
    setTempValue(currentValue);
  };

  const handleSubmit = () => {
    if (isUsingRHF) {
      rhf.field.onChange(tempValue);
    } else {
      setValue?.(tempValue);
    }
    setOpen(false);
  };

  const selectedLabel = options.find((o) => o.value === selectedValue);

  const dynamicWidth = useMemo(() => width, [width])
  const dynamicHeight = useMemo(() => height, [height])
  return (
    <div className="w-full">
      {label && (
        <div className="text-sm font-medium mb-2">
          {label}
          {required && <span className="text-destructive ml-0.5">*</span>}
        </div>
      )}

      <div className="relative w-full">
        {disabled ? (
          <div
            className={cn(
              "border rounded-md px-2 flex items-center cursor-not-allowed",
              dynamicHeight ? `h-[${dynamicHeight}px]` : "h-[42px]",
              typeof dynamicWidth === "number"
                ? `w-[${dynamicWidth}px]`
                : dynamicWidth
                  ? `w-[${dynamicWidth}]`
                  : "w-full",
              className
            )}
          >
            {selectedLabel ? (
              <span>{selectedLabel.label}</span>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
          </div>
        ) : (
          <Popover open={open} onOpenChange={setOpen} modal>
            <PopoverTrigger asChild>
              <div
                className={cn(
                  "border rounded-md px-2 flex items-center cursor-pointer",
                  dynamicHeight ? `h-[${dynamicHeight}px]` : "h-[42px]",
                  typeof dynamicWidth === "number"
                    ? `w-[${dynamicWidth}px]`
                    : dynamicWidth
                      ? `w-[${dynamicWidth}]`
                      : "w-full",
                  className
                )}
              >
                <div className="flex gap-1 flex-1 overflow-x-auto">
                  {selectedLabel ? (
                    <span>{selectedLabel.label}</span>
                  ) : (
                    <span className="text-muted-foreground">{placeholder}</span>
                  )}
                </div>
                <Assets.SelectDown className="ml-2 opacity-50" />
              </div>
            </PopoverTrigger>

            <PopoverContent className="p-0 animate-in fade-in-0 zoom-in-95 duration-200 w-[var(--radix-popover-trigger-width)]" align="start">
              <Command className="w-full">
                <div className="px-4 py-3 bg-gray-50">
                  <h3 className="text-sm font-normal text-gray-500">Form Selection</h3>
                </div>
                {searchEnable && (
                  <CommandInput
                    value={searchValue}
                    onValueChange={setSearchValue}
                    placeholder="Search..."
                  />
                )}
                <CommandList>
                  <CommandEmpty>No record found</CommandEmpty>
                  <CommandGroup>
                    {options.map((opt) => {
                      const isSelected = tempValue === opt.value;

                      return (
                        <CommandItem
                          key={opt.value}
                          value={opt.label}
                          disabled={opt.isDisabled}
                          onSelect={() => handleSelect(opt.value)}
                          className="flex items-center gap-2 py-2 cursor-pointer transition-all duration-200 hover:bg-gray-50"
                        >
                          <div
                            className={cn(
                              "w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all duration-300 ease-out",
                              isSelected
                                ? "border-[#F7941E] scale-110"
                                : "border-gray-400 scale-100"
                            )}
                          >
                            {isSelected && (
                              <div className="w-2 h-2 rounded-full bg-[#F7941E] animate-in zoom-in-50 duration-200" />
                            )}
                          </div>
                          <span className={cn(
                            "flex-1 cursor-pointer select-none transition-colors duration-200 text-sm",
                            isSelected ? "text-gray-900 font-semibold" : "text-gray-500"
                          )}>
                            {opt.label}
                          </span>
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                </CommandList>

                <div className="p-2">
                  <Button
                    className={`w-full  ${tempValue ? "bg-[#F7941E]" : "bg-disabled"}`}
                    disabled={!tempValue}
                    onClick={handleSubmit}
                  >
                    Done
                  </Button>
                </div>

                {showContent}
              </Command>
            </PopoverContent>
          </Popover>
        )}

        {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
      </div>
    </div>
  );
}
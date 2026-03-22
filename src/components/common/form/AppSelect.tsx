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
import { Popover, PopoverContent, PopoverTrigger } from "@app/components/ui/popover";
import { Check, X } from "lucide-react";
import { Assets } from "@app/components/assets";
import { useController, Control, useForm } from "react-hook-form";
import { AppCheckbox } from "./AppCheckbox";
import { useMemo } from "react";

type Option = {
  value: string | number;
  label: string;
  isDisabled?: boolean;
};
type AppSelectProps = {
  label?: string;
  options: Option[];
  value?: string | string[];
  setValue?: (val: any | any[], dropdownEl?: HTMLElement) => void;
  name?: string;
  control?: Control<any>;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  searchEnable?: boolean;
  allowUnselect?: boolean;
  multiple?: boolean;
  className?: string;
  height?: number;
  width?: number | string;
  labelForCount?: string;
  pluralLabelForCount?: string;
  showCountSummary?: boolean;
  disableFloatingPlaceholder?: boolean;
  searchValue?: string;
  setSearchValue?: (val: string) => void;
  showContent?: any;
};

export function AppSelect({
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
  allowUnselect = true,
  multiple = false,
  className,
  height,
  width,
  labelForCount,
  pluralLabelForCount,
  showCountSummary,
  disableFloatingPlaceholder,
  searchValue,
  setSearchValue,
  showContent = null,
}: AppSelectProps) {
  const [open, setOpen] = React.useState(false);
  const popoverRef = React.useRef<HTMLDivElement | null>(null);

  const dummyControl = useForm().control;
  const rhf = useController({
    name: name || "__dummy__",
    control: control ?? dummyControl,
  });

  const isUsingRHF = !!(control && name);

  const fieldValue: any = isUsingRHF ? rhf.field.value : value;

  const selectedValue: string | string[] =
    (isUsingRHF ? rhf.field.value : value) ?? (multiple ? [] : "");

  const error = isUsingRHF ? (rhf.fieldState?.error?.message ?? "") : "";

  const handleSelect = React.useCallback((currentValue: string | number) => {
    if (multiple) {
      const currentArray = Array.isArray(selectedValue) ? selectedValue : [];
      const newValue = currentArray.map(String).includes(String(currentValue))
        ? currentArray.filter((val) => String(val) !== String(currentValue))
        : [...currentArray, currentValue];

      if (isUsingRHF) {
        rhf.field.onChange(newValue);
      } else {
        setValue?.(newValue, popoverRef.current ?? undefined);
      }
    } else {
      let newValue: string | number;

      if (selectedValue === currentValue) {
        if (!allowUnselect) return;
        newValue = "";
      } else {
        newValue = currentValue;
      }

      if (isUsingRHF) {
        rhf.field.onChange(newValue);
      } else {
        setValue?.(newValue, popoverRef.current ?? undefined);
      }
      setOpen(false);
    }
  }, [multiple, selectedValue, isUsingRHF]);

  const selectedLabels = multiple
    ? options.filter((o) => (selectedValue as (string | number)[])?.includes(o.value))
    : options.find((o) => o.value === selectedValue) || null;

  const dynamicHeight = useMemo(() => height, [height])
  const dynamicWidth = useMemo(() => width, [width])


  return (
    <div className="w-full" ref={popoverRef}>
      {label && (
        <div className="text-sm font-medium mb-2">
          {label}
          {required && <span className="text-destructive ml-0.5">*</span>}
        </div>
      )}

      <div className="relative w-full">
        {!disableFloatingPlaceholder &&
          (multiple ? (selectedValue as string[])?.length > 0 : !!selectedValue) && (
            <span
              className={cn(
                "absolute -top-2 left-3 z-10 px-1 text-xs max-w-full truncate bg-white",
                (multiple ? (selectedValue as string[])?.length > 0 : !!selectedValue)
                  ? "text-foreground font-medium"
                  : "text-muted-foreground"
              )}
            >
              {placeholder}
              {required && <span className="text-danger">*</span>}
            </span>
          )}

        {disabled ? (
          <div
            className={cn(
              "border rounded-md px-2 flex items-center cursor-not-allowed bg-transparent",
              dynamicHeight ? `h-[${dynamicHeight}px]` : "h-[42px]",
              typeof dynamicWidth === "number"
                ? `w-[${dynamicWidth}px]`
                : dynamicWidth
                  ? `w-[${dynamicWidth}]`
                  : "w-full",
              className
            )}
          >
            {Array.isArray(selectedLabels) ? (
              selectedLabels.length > 0 ? (
                <span className="truncate">
                  {selectedLabels.map((opt) => opt.label).join(", ")}
                </span>
              ) : (
                <span className="truncate text-muted-foreground">{placeholder}  {required && <span className="text-danger">*</span>}</span>
              )
            ) : selectedLabels ? (
              <span className="truncate">{selectedLabels.label}  {required && <span className="text-danger">*</span>}</span>
            ) : (
              <span className="truncate text-muted-foreground">{placeholder}  {required && <span className="text-danger">*</span>}</span>
            )}
          </div>
        ) : (
          <Popover open={open} onOpenChange={setOpen} modal>
            <PopoverTrigger asChild>
              <div
                className={cn(
                  "border rounded-md px-2 flex items-center cursor-pointer hover:bg-muted",
                  dynamicHeight ? `h-[${height}px]` : "h-[42px]",
                  typeof dynamicWidth === "number"
                    ? `w-[${dynamicWidth}px]`
                    : dynamicWidth
                      ? `w-[${dynamicWidth}]`
                      : "w-full",
                  className
                )}
              >
                <div className="flex items-center gap-1 overflow-x-auto whitespace-nowrap scrollbar-hide flex-1">
                  {Array.isArray(value) ? (
                    value.length > 0 ? (
                      showCountSummary && labelForCount ? (
                        <span className="truncate">
                          {`${value.length} ${value.length > 1
                            ? pluralLabelForCount || `${labelForCount}s`
                            : labelForCount
                            }`}
                        </span>
                      ) : (
                        Array.isArray(selectedLabels) && selectedLabels?.map((opt) => (
                          <span
                            key={opt.value}
                            className="flex items-center gap-1 px-1 rounded-md text-sm shrink-0 bg-muted/60 hover:bg-muted transition-colors cursor-pointer group"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {opt.label}
                            <X
                              className="h-3 w-3 cursor-pointer opacity-60 group-hover:opacity-100 hover:text-destructive"
                              onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                handleSelect(opt.value);
                              }}
                            />
                          </span>
                        ))
                      )
                    ) : (
                      <span className="text-muted-foreground truncate">
                        {placeholder}
                        {required && <span className="text-danger">*</span>}
                      </span>
                    )
                  ) : (selectedLabels && !Array.isArray(selectedLabels)) ? (
                    <span className="truncate">{selectedLabels.label}</span>
                  ) : (
                    <span className="text-muted-foreground truncate">
                      {placeholder}
                      {required && <span className="text-danger">*</span>}
                    </span>
                  )}
                </div>
                <Assets.SelectDown className="ml-2 shrink-0 opacity-50" />
              </div>
            </PopoverTrigger>

            <PopoverContent
              align="start"
              sideOffset={4}
              alignOffset={0}
              avoidCollisions
              className={cn(
                "p-0 min-w-[200px] w-[var(--radix-popover-trigger-width)] max-w-[400px]"
              )}
            >
              <Command>
                {searchEnable && (
                  <CommandInput
                    value={searchValue}
                    onValueChange={setSearchValue}
                    placeholder="Search..."
                  />
                )}
                <CommandList>
                  {!showContent && <CommandEmpty>No record found</CommandEmpty>}
                  <CommandGroup>
                    {options.map((opt) => {
                      const isSelected = multiple
                        ? (selectedValue as (string | number)[])?.includes(opt.value)
                        : selectedValue === opt.value;

                      return (
                        <CommandItem
                          key={opt.value}
                          value={opt.label}
                          onSelect={() => {
                            if (!opt.isDisabled) {
                              // ✅ prevent selection when disabled
                              if (!multiple) handleSelect(opt.value);
                            }
                          }}
                          disabled={opt.isDisabled}
                          className={cn(
                            "hover:bg-muted flex items-center gap-2",
                            opt.isDisabled && "opacity-50 cursor-not-allowed pointer-events-none", // ✅ visual disable
                            isSelected &&
                            "data-[selected=true]:text-foreground data-[selected=true]:bg-muted"
                          )}
                        >
                          {multiple ? (
                            <AppCheckbox
                              label={opt.label}
                              value={isSelected}
                              setValue={() => handleSelect(opt.value)}
                              className="border-border"
                            />
                          ) : (
                            <>
                              {opt.label}
                              <Check
                                className={cn("ml-auto", isSelected ? "opacity-100" : "opacity-0")}
                              />
                            </>
                          )}
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                </CommandList>
                {showContent && showContent}
              </Command>
            </PopoverContent>
          </Popover>
        )}

        {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
      </div>
    </div>
  );
}

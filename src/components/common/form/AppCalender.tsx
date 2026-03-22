"use client";

import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@app/lib/utils";
import { Button } from "@app/components/ui/button";
import { Calendar } from "@app/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@app/components/ui/popover";
import { Controller, Control } from "react-hook-form";
import { ReactNode, useState } from "react";

type AppCalendarProps = {
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  control?: Control<any>;
  date?: Date;
  setDateAction?: (date: Date | undefined) => void;
  error?: ReactNode;
  disablePastDates?: boolean;
  disableFutureDates?: boolean;
  defaultDate?: boolean;
  floatPlaceholder?: boolean;
};

export function AppCalendar({
  label,
  placeholder = "Pick a Date",
  required = false,
  disabled = false,
  name,
  control,
  date,
  setDateAction,
  error,
  disablePastDates = true,
  disableFutureDates = false,
  defaultDate = false,
  floatPlaceholder = false,
}: AppCalendarProps) {

  const [open, setOpen] = useState(false);

  const renderCalendar = (selectedDate: Date | null, onChange: (val: Date | undefined) => void) => (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="relative w-full">
          {floatPlaceholder && (
            <label
              className={cn(
                "absolute px-1 transition-all duration-200 pointer-events-none",
                selectedDate
                  ? "-top-2 text-xs text-foreground left-3 bg-primary-foreground"
                  : "top-2.5 text-sm text-muted-foreground left-3 bg-transparent"
              )}
            >
              {placeholder}
              {required && <span className="text-destructive ml-0.5">*</span>}
            </label>
          )}
          <Button
            disabled={disabled}
            variant="outline"
            className={cn(
              "w-full h-10.5 pl-3 text-left font-normal bg-transparent border rounded-md",
              "hover:text-disabled hover:bg-disabled/20",
              !selectedDate && "text-muted-foreground",
              disabled ? "border-muted" : "border"
            )}
          >
            {selectedDate
              ? format(selectedDate, "dd/MM/yyyy")
              : (!floatPlaceholder && <span>{placeholder}{required && <span className="text-danger">*</span>}</span>)}
            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
          </Button>
        </div>
      </PopoverTrigger>

      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selectedDate ?? undefined}
          onSelect={(val) => {
            onChange(val);
            setOpen(false); // close popover after selection
          }}
          initialFocus
          defaultMonth={defaultDate ? date : undefined}
          disabled={(day) => {
            const today = new Date(new Date().setHours(0, 0, 0, 0));

            if (disablePastDates && day < today) return true;
            if (disableFutureDates && day > today) return true;

            return false;
          }}
        />
      </PopoverContent>
    </Popover>
  );

  const calendarLabel = label && (
    <div className="text-sm font-medium mb-2">
      {label} {required && <span className="text-destructive ml-0.5">*</span>}
    </div>
  );

  if (control && name) {
    return (
      <div className="w-full">
        {calendarLabel}
        <Controller
          name={name}
          control={control}
          render={({ field, fieldState }) => (
            <>
              {renderCalendar(field.value ?? null, field.onChange)}
              {fieldState.error?.message && (
                <p className="mt-1 text-sm text-destructive">{fieldState.error.message}</p>
              )}
            </>
          )}
        />
      </div>
    );
  }

  return (
    <div className="w-full">
      {calendarLabel}
      {renderCalendar(date ?? null, setDateAction ?? (() => {}))}
      {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  );
}

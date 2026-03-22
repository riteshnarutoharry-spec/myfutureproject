"use client";
import React from "react";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";

import { cn } from "@app/lib/utils";
import { Button } from "@app/components/ui/button";
import { Calendar } from "@app/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@app/components/ui/popover";
import { PopoverClose } from "@radix-ui/react-popover";
import { z } from "zod";
import { Assets } from "@app/components/assets";

type CalenderProps<T extends z.ZodTypeAny> = {
  lable?: string;
  date: DateRange | undefined;
  setDateAction: (range: DateRange | undefined) => void;
  disabled?: boolean;
  isIcon?: boolean;
  disableFutureDates?: boolean;
};

export function AppDateRange<T extends z.ZodTypeAny>({
  lable,
  date,
  setDateAction,
  disabled = false,
  isIcon = false,
  disableFutureDates = false,
}: CalenderProps<T>) {

  const [tempDate, setTempDate] = React.useState<DateRange | undefined>(date);

  const handleDoneClick = () => {
    setDateAction(tempDate);
  };

  const handleClearClick = () => {
    setTempDate(undefined);
    setDateAction(undefined);
  };

  const handleTodayClick = () => {
    const today = new Date();
    setTempDate({ from: today, to: today });
  };

  return (
    <div className={cn("grid")}>
      <div className="text-sm font-medium">{lable}</div>
      <Popover>
        <PopoverTrigger asChild>
          {isIcon ? (
            <Button variant="outline" className="w-10 h-10 border-0 bg-white">
              <Assets.DateRangeCalendar />
            </Button>
          ) : (
            <Button
              variant="outline"
              className={cn(
                "w-[300px] justify-start text-left font-normal bg-primary-foreground",
                !date && "text-muted-foreground"
              )}
            >
              <Assets.Calendar />
              {date?.from ? (
                date.to ? (
                  <>
                    {format(date.from, "LLL dd, y")} - {format(date.to, "LLL dd, y")}
                  </>
                ) : (
                  format(date.from, "LLL dd, y")
                )
              ) : (
                <span>Pick a date</span>
              )}
            </Button>
          )}
        </PopoverTrigger>

        <PopoverContent className="w-auto max-h-[55dvh] overflow-y-scroll p-0" align="start">
          <Calendar
            mode="range"
            selected={tempDate}
            onSelect={setTempDate}
            numberOfMonths={2}
            disabled={disableFutureDates ? { after: new Date() } : undefined}
          />
          <hr />

          <div className="flex justify-between items-center p-3">
            <div
              className="font-semibold text-sm cursor-pointer hover:underline"
              onClick={handleTodayClick}
            >
              Today
            </div>
            <div>
              <Button variant="ghost" className="text-xs" onClick={handleClearClick}>
                Clear
              </Button>
              <PopoverClose asChild>
                <Button variant="ghost" className="text-xs ml-2">
                  Cancel
                </Button>
              </PopoverClose>

              <PopoverClose asChild>
                <Button
                  className={`text-xs ml-2 ${
                    tempDate?.from && tempDate?.to
                      ? "bg-[#D4C5A7] hover:bg-orange-500"
                      : "bg-gray-300 cursor-not-allowed"
                  }`}
                  disabled={!tempDate?.from || !tempDate?.to}
                  onClick={handleDoneClick}
                >
                  Done
                </Button>
              </PopoverClose>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

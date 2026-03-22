"use client";

import { cn } from "@app/lib/utils";
import { Button } from "@app/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@app/components/ui/popover";
import { z } from "zod";
import { Assets } from "@app/components/assets";
import { AppRadioGroup } from "@app/components";
import { Checkbox } from "@app/components/ui/checkbox";
import { useState } from "react";

type ColumnProps<T extends z.ZodTypeAny> = {
    optionalColumns: string[] | undefined
    onOptionalColumnsChange?: (value: string[]) => void | undefined;
};

export function Columns<T extends z.ZodTypeAny>({
    optionalColumns,
    onOptionalColumnsChange
}: ColumnProps<T>) {
    const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
    const toggleValue = (value: string) => {
        if (!selectedColumns) return;

        let updated: string[];

        if (selectedColumns.includes(value)) {
            updated = selectedColumns.filter((v) => v !== value);
        } else {
            updated = [...selectedColumns, value];
        }

        setSelectedColumns(updated);
        onOptionalColumnsChange?.(updated);
    };

    return (
        <div className={cn("grid")}>
            <Popover>
                <PopoverTrigger asChild>

                    <Button
                        variant="outline"
                        className="gap-2 border-0 bg-white shadow-white"
                    >
                        <Assets.Columns />
                    </Button>

                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                    <div className="flex justify-between">
                        <div className="mx-3 my-3 text-sm font-semibold">
                            <div className="flex flex-col gap-2">
                                {optionalColumns?.map((option) => (
                                    <div className="flex items-center gap-3 p-2" key={option}>
                                        <Checkbox
                                            className="border-border"
                                            id={option}
                                            checked={selectedColumns?.includes(option)}
                                            onCheckedChange={() => toggleValue(option)}
                                        />
                                        <label
                                            htmlFor={option}
                                            className={cn(
                                                "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
                                            )}
                                        >
                                            {option}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}

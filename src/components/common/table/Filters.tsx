"use client";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@app/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@app/components/ui/popover";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@app/components/ui/accordion";
import { z, ZodTypeAny, ZodObject } from "zod";
import { Label } from "@app/components/ui/label";
import { Assets } from "@app/components/assets";
import { Checkbox } from "@app/components/ui/checkbox";
import { Input } from "@app/components/ui/input";

export type FilterType = "single" | "multiple";

export type FilterConfig = {
  key: string;
  label: string;
  type: FilterType;
  options: string[];
  default?: any;
  searchable?: boolean;
  emptyMessage?: string;
  searchValue?: string;
  enableSelectAll?: boolean;
};

export type filterOptions = {
  key: any;
  value: any;
  label: any;
}

export type FilterNewConfig = {
  key: string;
  label: string;
  type: FilterType;
  options: filterOptions[];
  default?: any;
  searchable?: boolean;
  emptyMessage?: string;
  searchValue?: string;
  enableSelectAll?: boolean;
};


export type CommonFilterNewProps = {
  filters: FilterNewConfig[];
  onApply: (data: Record<string, any>) => void;
  onClear?: () => void;
  selectedFilters: Record<string, any>;
  onChange?: (data: Record<string, any>) => void;
  onSearch?: (key: string, text: string) => void;
  display?: string;
  maxHeight?: string;
};

export type CommonFilterProps = {
  filters: FilterConfig[];
  onApply: (data: Record<string, any>) => void;
  onClear?: () => void;
  selectedFilters: Record<string, any>;
  onChange?: (data: Record<string, any>) => void;
  onSearch?: (key: string, text: string) => void;
  display?: string;
  maxHeight?: string;
};

export const generateFilterSchema = (filters: FilterConfig[]) => {
  const shape: Record<string, ZodTypeAny> = {};
  for (const filter of filters) {
    const options = [...filter.options] as [string, ...string[]];
    const enumSchema = z.enum(options);
    shape[filter.key] =
      filter.type === "single" ? enumSchema.optional() : z.array(enumSchema).optional();
  }
  return z.object(shape) as ZodObject<any>;
};

export const getDefaultFilterState = (filters: FilterConfig[]) => {
  const defaultState: Record<string, any> = {};
  filters.forEach((filter) => {
    defaultState[filter.key] =
      filter.type === "single" ? (filter.default ?? undefined) : (filter.default ?? []);
  });
  return defaultState;
};

export const getDefaultNewFilterState = (
  filters: { key: string; type: "single" | "multiple" }[]
): Record<string, undefined> => {
  const state: Record<string, undefined> = {};

  filters.forEach((filter) => {
    state[filter.key] = undefined;
  });

  return state;
};

export function TableFilters({
  filters,
  onApply,
  onClear,
  onChange,
  selectedFilters = {},
  onSearch,
  display,
  maxHeight = "80",
}: CommonFilterProps) {
  const [open, setOpen] = useState(false);

  const initializedFilters =
    Object.keys(selectedFilters || {}).length > 0
      ? selectedFilters
      : getDefaultFilterState(filters);

  useEffect(() => {
    if (onChange) {
      onChange(initializedFilters);
    }
  }, []);

  const toggleValue = (
    key: string,
    value: string,
    isSingle: boolean,
    bulkAction?: "selectAll" | "unselectAll"
  ) => {
    const current = Array.isArray(selectedFilters[key]) ? selectedFilters[key] : [];

    let updatedState: Record<string, any>;

    if (bulkAction === "selectAll") {
      updatedState = {
        ...selectedFilters,
        [key]: [...(filters.find((f) => f.key === key)?.options ?? [])],
      };
    } else if (bulkAction === "unselectAll") {
      updatedState = { ...selectedFilters, [key]: [] };
    } else if (isSingle) {
      updatedState = {
        ...selectedFilters,
        [key]: selectedFilters[key] === value ? undefined : value,
      };
    } else {
      const updated = current.includes(value)
        ? current.filter((v: string) => v !== value)
        : [...current, value];
      updatedState = { ...selectedFilters, [key]: updated };
    }

    const normalizedState = normalizeFilterState(updatedState);

    if (onChange) onChange(normalizedState);
  };

  const clearFilter = () => {
    const cleared = getDefaultFilterState(filters);
    if (onChange) onChange(cleared);
    if (onClear) onClear();
    setOpen(false);
  };

  const normalizeFilterState = (state: Record<string, any>) => {
    const normalized = { ...state };
    filters.forEach((filter) => {
      const value = state[filter.key];
      if (filter.type === "single") {
        if (!value) normalized[filter.key] = undefined;
      } else {
        if (!Array.isArray(value) || value.length === 0) {
          normalized[filter.key] = undefined;
        }
      }
    });
    return normalized;
  };

  const isFilterChecked = useMemo(() => {
    return Object.values(selectedFilters).some(x => {
      if (Array.isArray(x)) {
        return x.length > 0;
      }

      if (typeof x === "string") {
        return x.trim().length > 0;
      }

      if (typeof x === "number") {
        return x !== 0 && !isNaN(x);
      }

      return false;
    });
  }, [selectedFilters]);

  const applyFilter = () => {
    onApply(selectedFilters);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="relative w-10 h-10 gap-2 border-0 bg-white shadow-white"
        >
          <Assets.Filters />

          {isFilterChecked && (
            <span className="absolute top-1.5 right-2 w-2.5 h-2.5 bg-orange-500 rounded-full"></span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent className={`w-sm overflow-y-auto p-6 relative rounded-2xl shadow-lg bg-white max-h-[${maxHeight}vh]`}>
        <div className="flex justify-between items-center mb-3">
          <h4 className="font-bold text-lg">Filters</h4>
        </div>
        <Accordion type="multiple" className="space-y-2">
          {filters
            .filter((filter) => (Array.isArray(filter.options) && filter.options.length > 0) || filter.emptyMessage != null) // skip empty ones
            .map((filter) => {
              const enableSelectAll = filter.type === "multiple" && filter.enableSelectAll !== false;
              const selectedValues = selectedFilters[filter.key] ?? [];
              const allSelected =
                filter.options.length > 0 &&
                filter.options.every((opt) => selectedValues.includes(opt));
              const handleToggle = (option: string) => {
                if (option === "All") {
                  toggleValue(filter.key, "", false, allSelected ? "unselectAll" : "selectAll");
                } else {
                  toggleValue(filter.key, option, filter.type === "single");
                }
              };
              return (
                <AccordionItem key={filter.key} value={filter.key} className="border-0">
                  <AccordionTrigger className="flex justify-between items-center font-bold py-2">
                    {filter.label}
                    {/* <Assets.ArrowDown className="transition-transform duration-200 ease-in-out data-[state=open]:rotate-180" /> */}
                  </AccordionTrigger>
                  <AccordionContent className={`pt-2 gap-2`}>
                    {filter.searchable && (
                      <Input
                        type="text"
                        placeholder="Search..."
                        className="col-span-2 pl-8 pr-8 py-2 border rounded w-full placeholder:truncate mb-3"
                        onChange={(e) => onSearch?.(filter.key, e.target.value)}
                        defaultValue={filter.searchValue}
                      />
                    )}
                    <div className={`max-h-50 overflow-y-scroll pt-2 gap-2 ${display === "row" ? "flex flex-col" : "grid grid-cols-2"}`}>
                      {!filter.options.length && filter.emptyMessage && (
                        <p className="col-span-2 text-center text-muted-foreground">
                          {filter.emptyMessage}
                        </p>
                      )}

                      {/* All Option */}
                      {/* {filter.type === "multiple" && filter.options?.length != 0 && ( */}
                      {enableSelectAll && filter.options.length !== 0 && (
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`${filter.key}-all`}
                            checked={allSelected}
                            onCheckedChange={() => handleToggle("All")}
                          />
                          <Label
                            htmlFor={`${filter.key}-all`}
                            className={`text-sm ${allSelected ? "text-foreground" : "text-disabled"} font-bold cursor-pointer`}
                          >
                            All
                          </Label>
                        </div>
                      )}

                      {/* Individual Options */}
                      {filter.options.length != 0 &&
                        filter.options.map((option, i) => {
                          const id = `${filter.key}-${option}`;
                          const selectedValues = selectedFilters[filter.key] ?? [];
                          const isChecked =
                            filter.type === "single"
                              ? selectedFilters[filter.key] === option
                              : selectedValues.includes(option);
                          const formattedOption = option.split("/").join("/\u200B");
                          return (
                            <div key={option + i} className="flex items-center gap-2">
                              <Checkbox
                                id={id}
                                checked={isChecked}
                                onCheckedChange={() => handleToggle(option)}
                              />
                              <Label
                                htmlFor={id}
                                // className="text-sm text-disabled cursor-pointer"
                                className={`text-sm cursor-pointer ${display === "row" ? '' : "max-w-[130px]"} break-words transition-colors duration-200 ${isChecked ? "text-black" : "text-disabled"
                                  }`}
                              >
                                {formattedOption}
                              </Label>
                            </div>
                          );
                        })}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
        </Accordion>

        <div className="flex gap-4 mt-4">
          <Button
            onClick={clearFilter}
            variant="outline"
            className="flex-1 text-base font-bold text-selectedBorder bg-primary-foreground border border-selectedBorder py-2"
          >
            Clear Filter
          </Button>
          <Button
            variant="submit"
            className="flex-1 py-2 text-base font-bold text-primary-foreground"
            onClick={applyFilter}
          >
            Apply Filter
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}


export function TableFiltersNew({
  filters,
  onApply,
  onClear,
  onChange,
  selectedFilters = {},
  onSearch,
  display,
  maxHeight = "80",
}: CommonFilterNewProps) {
  const [open, setOpen] = useState(false);

  const initializedFilters =
    Object.keys(selectedFilters).length > 0
      ? selectedFilters
      : getDefaultNewFilterState(filters);

  useEffect(() => {
    if (onChange) {
      onChange(initializedFilters);
    }
  }, []);

  const toggleValue = (
    key: string,
    value: string,
    isSingle: boolean,
    bulkAction?: "selectAll" | "unselectAll"
  ) => {
    const current = Array.isArray(selectedFilters[key]) ? selectedFilters[key] : [];

    let updatedState: Record<string, any>;

    if (bulkAction === "selectAll") {
      updatedState = {
        ...selectedFilters,
        [key]: [...(filters.find((f) => f.key === key)?.options?.map((op) => op.value) ?? [])],
      };
    } else if (bulkAction === "unselectAll") {
      updatedState = { ...selectedFilters, [key]: [] };
    } else if (isSingle) {
      updatedState = {
        ...selectedFilters,
        [key]: selectedFilters[key] === value ? undefined : value,
      };
    } else {
      const updated = current.includes(value)
        ? current.filter((v: string) => v !== value)
        : [...current, value];
      updatedState = { ...selectedFilters, [key]: updated };
    }

    const normalizedState = normalizeFilterState(updatedState);

    if (onChange) onChange(normalizedState);
  };

  const clearFilter = () => {
    const cleared = getDefaultNewFilterState(filters);
    if (onChange) onChange(cleared);
    if (onClear) onClear();
    setOpen(false);
  };

  const normalizeFilterState = (state: Record<string, any>) => {
    const normalized = { ...state };
    filters.forEach((filter) => {
      const value = state[filter.key];
      if (filter.type === "single") {
        if (!value) normalized[filter.key] = undefined;
      } else {
        if (!Array.isArray(value) || value.length === 0) {
          normalized[filter.key] = undefined;
        }
      }
    });
    return normalized;
  };

  const isFilterChecked = useMemo(() => {
    return Object.values(selectedFilters).some(x => {
      if (Array.isArray(x)) {
        return x.length > 0;
      }

      if (typeof x === "string") {
        return x.trim().length > 0;
      }

      if (typeof x === "number") {
        return x !== 0 && !isNaN(x);
      }

      return false;
    });
  }, [selectedFilters]);

  const applyFilter = () => {
    onApply(selectedFilters);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="relative w-10 h-10 gap-2 border-0 bg-white shadow-white"
        >
          <Assets.Filters />

          {isFilterChecked && (
            <span className="absolute top-1.5 right-2 w-2.5 h-2.5 bg-orange-500 rounded-full"></span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent className={`w-sm max-h-[${maxHeight}vh] overflow-y-auto p-6 relative rounded-2xl shadow-lg bg-white`}>
        <div className="flex justify-between items-center mb-3">
          <h4 className="font-bold text-lg">Filters</h4>
        </div>
        <Accordion type="multiple" className="space-y-2">
          {filters
            .filter((filter) => (Array.isArray(filter.options) && filter.options.length > 0) || filter.emptyMessage != null) // skip empty ones
            .map((filter) => {
              const enableSelectAll = filter.type === "multiple" && filter.enableSelectAll !== false;
              const selectedValues = selectedFilters[filter.key] ?? [];
              const allSelected =
                filter.options.length > 0 &&
                filter.options.every((opt) => selectedValues.includes(opt?.value));
              return (
                <AccordionItem key={filter.key} value={filter.key} className="border-0">
                  <AccordionTrigger className="flex justify-between items-center font-bold py-2">
                    {filter.label}
                  </AccordionTrigger>
                  <AccordionContent className={`pt-2 gap-2`}>
                    {filter.searchable && (
                      <Input
                        type="text"
                        placeholder="Search..."
                        className="col-span-2 pl-8 pr-8 py-2 border rounded w-full placeholder:truncate mb-3"
                        onChange={(e) => onSearch?.(filter.key, e.target.value)}
                        defaultValue={filter.searchValue}
                      />
                    )}
                    <div className={`max-h-50 overflow-y-scroll pt-2 gap-2 ${display === "row" ? "flex flex-col" : "grid grid-cols-2"}`}>
                      {!filter.options.length && filter.emptyMessage && (
                        <p className="col-span-2 text-center text-muted-foreground">
                          {filter.emptyMessage}
                        </p>
                      )}

                      {/* All Option */}
                      {/* {filter.type === "multiple" && filter.options?.length != 0 && ( */}
                      {enableSelectAll && filter.options.length !== 0 && (
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`${filter.key}-all`}
                            checked={allSelected}
                            onCheckedChange={() => toggleValue(filter.key, "", false, allSelected ? "unselectAll" : "selectAll")}
                          />
                          <Label
                            htmlFor={`${filter.key}-all`}
                            className={`text-sm ${allSelected ? "text-foreground" : "text-disabled"} font-bold cursor-pointer`}
                          >
                            All
                          </Label>
                        </div>
                      )}

                      {/* Individual Options */}
                      {filter.options.length != 0 &&
                        filter.options.map((option, i) => {
                          const id = `${filter.key}-${option?.key}`;
                          const selectedValues = selectedFilters[filter.key] ?? [];
                          const isChecked =
                            filter.type === "single"
                              ? selectedFilters[filter.key] === option.value
                              : (selectedValues as any[]).includes(
                                option.value
                              );
                          return (
                            <div key={option?.key + i} className="flex items-center gap-2">
                              <Checkbox
                                id={id}
                                checked={isChecked}
                                onCheckedChange={() => toggleValue(
                                  filter.key,
                                  option.value,
                                  filter.type === "single"
                                )}
                              />
                              <Label
                                htmlFor={id}
                                // className="text-sm text-disabled cursor-pointer"
                                className={`text-sm cursor-pointer ${display === "row" ? '' : "max-w-[130px]"} break-words transition-colors duration-200 ${isChecked ? "text-black" : "text-disabled"
                                  }`}
                              >
                                {String(option.label)}
                              </Label>
                            </div>
                          );
                        })}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
        </Accordion>

        <div className="flex gap-4 mt-4">
          <Button
            onClick={clearFilter}
            variant="outline"
            className="flex-1 text-base font-bold text-selectedBorder bg-primary-foreground border border-selectedBorder py-2"
          >
            Clear Filter
          </Button>
          <Button
            variant="submit"
            className="flex-1 py-2 text-base font-bold text-primary-foreground"
            onClick={applyFilter}
          >
            Apply Filter
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
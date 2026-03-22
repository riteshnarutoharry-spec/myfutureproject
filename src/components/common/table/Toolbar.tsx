"use client";
import { Tabs, TabsList, TabsTrigger } from "@app/components/ui/tabs";

import { z } from "zod";
import { TableFilters, TableFiltersNew } from "./Filters";
import { PaginationControl } from "./Pagination";
import React, { useEffect, useRef, useState } from "react";
import { AppDateRange } from "../DateRange";
import { Columns } from "./Columns";
import { Assets } from "@app/components/assets";
import { Input } from "@app/components/ui/input";
import { AppRadioGroup, AppSelect, CommentDropdown } from "@app/components";
import { ReactNode } from "react";
import { middleExpandAnimation } from "@app/animation/animation";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@app/lib/utils";

const TabSchema = z.object({
  value: z.string(),
  key: z.string(),
});

const TabsContentSchema = z.object({
  tabs: z.array(TabSchema),
  selectedTab: z.string(),
  onTabChange: z.function().args(z.string()).returns(z.void()),
  border: z.boolean().optional(),
  isVisible: z.boolean().optional(),
});

type TabContentProps = z.infer<typeof TabsContentSchema>;
type Tabs = z.infer<typeof TabSchema>;

const RadioSchema = z.object({
  name: z.string() || "",
  options: z.array(z.any()),
  value: z.string(),
  onValueChange: z.function().args(z.string()).returns(z.void()),
});

const Commentchema = z.object({
  Comments: z.array(z.any()),
  onAddChange: z.function().args(z.string()).returns(z.void()),
});

const FilterConfigSchema = z.object({
  key: z.string(),
  label: z.string(),
  type: z.enum(["single", "multiple"]),
  options: z.array(z.string()),
  default: z.any().optional(),
  searchable: z.boolean().optional(),
  searchValue: z.string().optional(),
  emptyMessage: z.string().optional(),
});

const filterSchema = z.object({
  filters: z.array(FilterConfigSchema),
  onApply: z.function().args(z.any()).returns(z.void()),
  onClear: z.function().optional(),
  onChange: z.function().args(z.any()).returns(z.void()).optional(),
  selectedFilters: z.record(z.union([z.string(), z.array(z.string()), z.undefined()])),
  onSearch: z.function().args(z.any()).returns(z.void()).optional(),
  display: z.string().optional(),
  maxHeight: z.string().optional(),
});

const paginationSchema = z.object({
  total: z.number(),
  startRecord: z.number(),
  endRecord: z.number(),
  currentPage: z.number(),
  pageSize: z.number().optional(),
  onPageSizeChange: z.function().args(z.number()).returns(z.void()),
  onPageChange: z.function().args(z.number()).returns(z.void()),
});

const select1Schema = z.object({
  // label: z.string(),
  options: z.array(z.any()),
  value: z.string(),
  placeholder: z.string(),
  disabled: z.boolean().optional(),
  onValueChange: z.function().args(z.any()).returns(z.void()),
  searchEnable: z.boolean().optional(),
});

const select2Schema = z.object({
  // label: z.string(),
  options: z.array(z.any()),
  value: z.string(),
  placeholder: z.string(),
  disabled: z.boolean().optional(),
  onValueChange: z.function().args(z.any()).returns(z.void()),
  searchEnable: z.boolean().optional(),
});

const dateRangeSchema = z.object({
  dateRange: z.any(),
  onApply: z.function().args(z.any()).returns(z.void()),
  searchEnable: z.boolean().optional(),
  disableFutureDates: z.boolean().optional(),
});

const searchSchema = z.object({
  searchPlaceholder: z.string().optional(),
  onSearch: z.function().args(z.any()).returns(z.void()),
  size: z.enum(["sm", "xs", "md", "lg"]).optional(),
  openSearch: z.boolean().default(false).optional()
});

const primitiveValue = z.union([
  z.string(),
  z.number(),
  z.boolean(),
]);

const filterOptionsScheme = z.object({
  key: primitiveValue,
  value: primitiveValue,
  label: primitiveValue,
});

const FilterNewConfigSchema = z.object({
  key: z.string(),
  label: z.string(),
  type: z.enum(["single", "multiple"]),
  options: z.array(filterOptionsScheme),
  default: z.any().optional(),
  searchable: z.boolean().optional(),
  searchValue: z.string().optional(),
  emptyMessage: z.string().optional(),
});

const filterNewSchema = z.object({
  filters: z.array(FilterNewConfigSchema),
  onApply: z.function().args(z.any()).returns(z.void()),
  onClear: z.function().optional(),
  onChange: z.function().args(z.any()).returns(z.void()).optional(),
  selectedFilters: z.record(z.union([z.string(), z.array(z.string()), z.undefined()])),
  onSearch: z.function().args(z.any()).returns(z.void()).optional(),
  display: z.string().optional(),
  maxHeight: z.string().optional(),
});


const SectionKeys = z.enum([
  "title",
  "tabs",
  "filters",
  "pagination",
  "dateRange",
  "columns",
  "customComponent",
  "customComponentRight",
  "select1",
  "select2",
  "select3",
  "search",
  "radio",
  "comment",
  "filtersNew"
]);

const leftSchema = z.array(SectionKeys);
const rightSchema = z.array(SectionKeys);

const TabsPropSchema = z.object({
  title: z.string().optional(),
  tabs: TabsContentSchema.optional(),
  filters: filterSchema.optional(),
  filtersNew: filterNewSchema?.optional(),
  pagination: paginationSchema.optional(),
  dateRange: dateRangeSchema.optional(),
  select1: select1Schema.optional(),
  select2: select2Schema.optional(),
  select3: select2Schema.optional(),
  left: leftSchema,
  right: rightSchema,
  search: searchSchema.optional(),
  optionalColumns: z.array(z.string()).optional(),
  onOptionalColumnsChange: z.function().args(z.array(z.string())).returns(z.void()).optional(),
  customActionsRight: z.array(z.any()).optional(),
  customComponentRight: z.custom<ReactNode>().optional(),
  customComponent: z.custom<ReactNode>().optional(),
  radio: RadioSchema.optional(),
  comment: Commentchema.optional(),
});

type TabsProp = z.infer<typeof TabsPropSchema>;

export const Toolbar = ({
  title,
  tabs,
  filters,
  filtersNew,
  pagination,
  left,
  right,
  search,
  dateRange,
  select1,
  select2,
  select3,
  optionalColumns,
  onOptionalColumnsChange,
  customActionsRight = [],
  customComponent,
  customComponentRight,
  radio,
  comment,
}: TabsProp) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const renderSectionItem = (key: string) => {
    const openSearchBox = () => setSearchOpen(true);
    const closeSearchBox = () => {
      search?.onSearch("");
      setSearchOpen(false);
    };

    switch (key) {
      case "title":
        return <div className="text-base font-semibold">{title}</div>;

      case "tabs":
        return (
          tabs &&
          tabs?.tabs?.length > 0 && (
            <CustomTabs
              tabs={tabs.tabs}
              onTabChange={tabs.onTabChange}
              selectedTab={tabs.selectedTab}
            />
          )
        );

      case "filters":
        return (
          filters &&
          filters?.filters?.length > 0 && (
            <TableFilters
              filters={filters.filters}
              onApply={(data) => filters.onApply(data)}
              onChange={(data) => {
                if (filters.onChange) {
                  filters.onChange(data);
                }
              }}
              onClear={() => filters.onClear?.()}
              selectedFilters={filters.selectedFilters}
              onSearch={filters.onSearch}
              display={filters?.display}
              maxHeight={filters?.maxHeight}
            />
          )
        );
      case "filtersNew":
        return (
          filtersNew &&
          filtersNew?.filters?.length > 0 && (
            <TableFiltersNew
              filters={filtersNew?.filters}
              onApply={(data) => filtersNew.onApply(data)}
              onChange={(data) => {
                if (filtersNew.onChange) {
                  filtersNew.onChange(data);
                }
              }}
              onClear={() => filtersNew.onClear?.()}
              selectedFilters={filtersNew.selectedFilters}
              onSearch={filtersNew.onSearch}
              display={filtersNew?.display}
              maxHeight={filtersNew?.maxHeight}
            />
          )
        );
      case "pagination":
        return (
          pagination && (
            <>
              <div className="h-6 w-50px bg-gray-300 rounded-sm z-100" />
              <PaginationControl
                total={pagination.total}
                startRecord={pagination.startRecord}
                endRecord={pagination.endRecord}
                currentPage={pagination.currentPage}
                pageSize={pagination.pageSize}
                onPageChange={(page) => pagination.onPageChange(page)}
                onPageSizeChange={(size) => pagination.onPageSizeChange(size)}
              />
            </>
          )
        );

      case "dateRange":
        return (
          dateRange && (
            <AppDateRange
              date={dateRange?.dateRange || undefined}
              setDateAction={dateRange?.onApply}
              isIcon
              disableFutureDates={dateRange?.disableFutureDates ?? false}
            />
          )
        );

      case "radio":
        return (
          radio && (
            <AppRadioGroup
              name={radio?.name || ""}
              options={radio?.options || []}
              onChange={(val) => radio?.onValueChange(val)}
              value={radio?.value || ""}
            />
          )
        );

      case "comment":
        return (
          comment && (
            <>
              <div className="h-6 w-px bg-gray-300 rounded-sm" />
              <CommentDropdown
                comments={comment?.Comments || []}
                onAddComment={(val) => comment?.onAddChange(val)}
              />
            </>
          )
        );

      case "select1":
        return (
          select1 && (
            <AppSelect
              disabled={select1.disabled}
              // lable={select1.label}
              placeholder={select1.placeholder}
              value={select1.value}
              setValue={select1.onValueChange}
              options={select1.options}
              searchEnable={select1.searchEnable}
            />
          )
        );

      case "select2":
        return (
          select2 && (
            <AppSelect
              disabled={select2.disabled}
              // lable={select2.label}
              placeholder={select2.placeholder}
              value={select2.value}
              setValue={select2.onValueChange}
              // onValueChange={select2.onValueChange}
              options={select2.options}
              searchEnable={select2.searchEnable}
            />
          )
        );
      case "select3":
        return (
          select3 && (
            <AppSelect
              disabled={select3.disabled}
              // lable={select2.label}
              placeholder={select3.placeholder}
              value={select3.value}
              setValue={select3.onValueChange}
              // onValueChange={select2.onValueChange}
              options={select3.options}
              searchEnable={select3.searchEnable}
            />
          )
        );

      case "columns":
        return (
          <Columns
            optionalColumns={optionalColumns}
            onOptionalColumnsChange={onOptionalColumnsChange}
          />
        );
      case "customComponent":
        // return <CreateOrder />;
        return <React.Fragment>{customComponent}</React.Fragment>;

      case "customComponentRight":
        // return <CreateOrder />;
        return <React.Fragment>{customComponentRight}</React.Fragment>;

      case "search":
        return (
          <>
            {search?.openSearch ? (
              // When onSearch is directly available → simple input mode
              <div className="relative flex-1 ">
                <div className="absolute left-2 top-1/2 -translate-y-1/2 text-disabledDark">
                  <Assets.Search />
                </div>
                <Input
                  type="text"
                  placeholder={search?.searchPlaceholder}
                  autoFocus
                  className={cn(
                    "p-2 w-10 pl-8 border border-gray rounded-lg placeholder:truncate placeholder:overflow-ellipsis placeholder:whitespace-nowrap",
                    search?.size ? `w-${search.size}` : "w-xs"
                  )}
                  onChange={(e) => search?.onSearch(e.target.value)}
                />
              </div>
            ) : (
              // Otherwise → toggle search mode (icon → input)
              <>
                {!searchOpen && (
                  <div
                    className="text-disabledDark cursor-pointer"
                    onClick={openSearchBox}
                  >
                    <Assets.Search className="mx-3" />
                  </div>
                )}
                {searchOpen && (
                  <div className="relative flex-1">
                    <div className="absolute left-2 top-1/2 -translate-y-1/2 text-disabledDark">
                      <Assets.Search />
                    </div>
                    <Input
                      type="text"
                      placeholder={search?.searchPlaceholder}
                      autoFocus
                      className={cn(
                        "p-2 w-10 pl-8 border rounded placeholder:truncate placeholder:overflow-ellipsis placeholder:whitespace-nowrap",
                        search?.size ? `w-${search.size}` : "w-xs"
                      )}
                      onChange={(e) => search?.onSearch(e.target.value)}
                    />
                    <div
                      className="absolute right-0.5 top-1/2 -translate-y-1/2 text-disabledDark cursor-pointer"
                      onClick={closeSearchBox}
                    >
                      <Assets.Cross />
                    </div>
                  </div>
                )}
              </>
            )}

          </>
        );

      default:
        return null;
    }
  };

  const scrollRef = useRef(null);

  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;

    setShowLeftArrow(scrollLeft > 0);
    setShowRightArrow(scrollLeft + clientWidth < scrollWidth - 1);
  };

  const scroll = (direction: any) => {
    const el: any = scrollRef.current;
    if (!el) return;

    el.scrollBy({
      left: direction === "left" ? -200 : 200,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    checkScroll();

    const resizeObserver = new ResizeObserver(() => {
      checkScroll();
    });

    resizeObserver.observe(el);

    return () => resizeObserver.disconnect();
  }, [left]);

  useEffect(() => {
    requestAnimationFrame(() => {
      checkScroll();
    });
  }, [left]);

  return (<div className="flex flex-col md:flex-row justify-between gap-4 h-16 px-4 border-b">

    <div className="relative flex items-center flex-1 min-w-0">

      {showLeftArrow && (
        <button
          onClick={() => scroll("left")}
          className="absolute left-0 top-0 z-10 h-full flex items-center bg-white px-1"
        >
          <Assets.RightArrowIcon className="w-[24px] h-[24px] rotate-[180deg] text-[#909090]" />
        </button>
      )}

      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className={`flex items-center gap-2 h-full overflow-x-auto overflow-y-hidden whitespace-nowrap scrollbar-hide w-full min-w-0 ${(showLeftArrow || showRightArrow) ? "" : ""}`}
      >
        {left.map((key) => (
          <div key={key} className="flex-shrink-0">
            {renderSectionItem(key)}
          </div>
        ))}
      </div>

      {showRightArrow && (
        <button
          onClick={() => scroll("right")}
          className="absolute right-0 top-0 z-10 h-full flex items-center bg-white px-1"
        >
          <Assets.RightArrowIcon className="w-[24px] h-[24px] text-[#909090]" />
        </button>
      )}

    </div>

    <div className="flex items-center gap-2 mt-[-5px] md:ml-auto md:mt-0 flex-shrink-0">
      {right.map((key) => (
        <React.Fragment key={key}>{renderSectionItem(key)}</React.Fragment>
      ))}
      {customActionsRight.map((element, idx) => (
        <React.Fragment key={`custom-action-${idx}`}>{element}</React.Fragment>
      ))}
    </div>

  </div>)

  return (
    <div className="flex flex-col md:flex-row justify-between gap-4 h-16 px-4 border-b-1">
      {/* Left section */}
      <div className="flex items-center gap-2 ml-2">
        {left.map((key) => (
          <React.Fragment key={key}>{renderSectionItem(key)}</React.Fragment>
        ))}
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2 mt-[-5px] md:ml-auto md:mt-0">
        {right.map((key) => (
          <React.Fragment key={key}>{renderSectionItem(key)}</React.Fragment>
        ))}
        {customActionsRight.map((element, idx) => (
          <React.Fragment key={`custom-action-${idx}`}>{element}</React.Fragment>
        ))}
      </div>
    </div>
  );
};

export const CustomTabs = ({ tabs, selectedTab, onTabChange, border = true }: TabContentProps) => {
  return (
    <Tabs value={selectedTab} onValueChange={onTabChange}>
      <TabsList className="flex items-end bg-transparent shadow-none cursor-pointer relative">
        {tabs?.map((item: Tabs) => (
          <TabsTrigger
            key={item.key}
            value={item.key}
            className={`
              relative px-0 py-2 mr-8 text-disabled
              data-[state=active]:bg-transparent
              data-[state=active]:shadow-none
              data-[state=active]:text-selectedBorder
            `}
          >
            {item.value}

            {border && (
              <AnimatePresence mode="wait">
                {selectedTab === item.key && (
                  <motion.div
                    key={item.key}
                    variants={middleExpandAnimation}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="absolute left-0 bottom-[-1.1rem] h-[2px] w-full bg-selectedBorder origin-left"
                  />
                )}
              </AnimatePresence>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
};

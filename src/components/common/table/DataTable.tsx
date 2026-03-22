"use client";
import { z } from "zod";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@app/components/ui/table";
import { cn } from "@app/lib/utils";
import { Assets } from "@app/components/assets";
import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { Checkbox } from "@app/components/ui/checkbox";
import { useDispatch } from "react-redux";
import { setParrenTableWidth } from "@app/lib/services/reducers";
import { useAppSelector } from "@app/lib/rtk/hooks";

export type Column<T extends z.ZodTypeAny> = {
  sortable?: boolean;
  key: keyof z.infer<T>;
  label: string | React.ReactNode;
  render?: (value: z.infer<T>[keyof z.infer<T>], row: z.infer<T>, idx?: number) => React.ReactNode;
  customHeaderComponent?: React.ReactNode;
  className?: string;
  sticky?: boolean | null;
  stickyPosition?: "left" | "right";
  stickyOffset?: number;
  paddingRight?: number;
  paddingLeft?: number;
  hideColumn?: boolean;
};

type DataTableProps<T extends z.ZodTypeAny> = {
  columns: Column<T>[];
  data: z.infer<T>[];
  sortBy?: keyof z.infer<T> | null;
  sortDirection?: "asc" | "desc" | null;
  onSortChange?: (column: string, direction: "asc" | "desc") => void;
  isEditable?: boolean;
  editableColumns?: (keyof z.infer<T>)[];
  setUpdatedRows?: React.Dispatch<React.SetStateAction<z.infer<T>[]>>;
  classParent?: string;
  showCheckbox?: boolean;
  onCheckboxCheck?: (selected: z.infer<T>[]) => void;
  showHeading?: boolean;
  showBody?: boolean;
  disableRowStripe?: boolean;
  customRowRenderer?: (row: z.infer<T>, idx: number) => React.ReactNode;
  sidebarTable?: boolean;
  selectedRow?: string | number | boolean | null | z.infer<T> | Array<T>;
  rowOnClick?: (row: z.infer<T>) => void;
  hoverRowbg?: boolean;
  selectedRowsList?: any[];
  selectedCheckBox?: { key: string; value: any }[];
  checkBoxCheckKey?: string;
  isChild?: boolean;
  fixedLayout?: boolean;
  defaultSelectedRows?: any[];
  emptyMsg?: string;
  disableExpandBorder?: boolean;
};

export function DataTable<T extends z.ZodTypeAny>({
  columns,
  data,
  sortDirection,
  onSortChange,
  sortBy,
  isEditable = false,
  editableColumns = [],
  setUpdatedRows,
  classParent,
  showCheckbox,
  onCheckboxCheck,
  showHeading = true,
  showBody = true,
  disableRowStripe = true,
  customRowRenderer = undefined,
  sidebarTable = false,
  selectedRow,
  rowOnClick,
  hoverRowbg = false,
  selectedRowsList,
  selectedCheckBox,
  checkBoxCheckKey,
  isChild = false,
  fixedLayout = false,
  defaultSelectedRows = [],
  emptyMsg,
  disableExpandBorder = false,
}: DataTableProps<T>) {
  const [editedData, setEditedData] = useState(() => [...data]);
  const [selectedRows, setSelectedRows] = useState<z.infer<T>[]>(
    selectedRowsList?.length ? selectedRowsList : []
  );
  const parentCellRefs = useRef<Record<string, HTMLTableCellElement | null>>({});
  const dispatch = useDispatch();
  const parentWidths = useAppSelector((state) => state.common.parentWidths);

  useEffect(() => {
    if (defaultSelectedRows?.length) {
      setSelectedRows(defaultSelectedRows);
    }
  }, [defaultSelectedRows]);

  useEffect(() => {
    if (isChild) return;

    requestAnimationFrame(() => {
      const widths: Record<string, number> = {};

      for (const key in parentCellRefs.current) {
        const el = parentCellRefs.current[key];
        if (el) {
          widths[key] = el.getBoundingClientRect().width;
        }
      }

      if (Object.keys(widths).length > 0 && customRowRenderer) {
        dispatch(setParrenTableWidth(widths));
      } else {
        dispatch(setParrenTableWidth({}));
      }
    });
  }, [editedData.length, customRowRenderer]);

  useEffect(() => {
    const matched = (selectedCheckBox ?? [])
      .map((sel) => data.find((row) => row[sel.key] === sel.value))
      .filter(Boolean);
    if (selectedCheckBox?.length) {
      setSelectedRows(matched);
    }
    if (data) {
      setEditedData([...data]);
    }
  }, [data, selectedCheckBox]);

  const handleInputChange = (rowIndex: number, key: keyof z.infer<T>, value: string) => {
    const updatedRow = {
      ...editedData[rowIndex],
      [key]: value,
    };
    const updatedData = [...editedData];
    updatedData[rowIndex] = updatedRow;
    setEditedData(updatedData);

    setUpdatedRows?.((prev) => {
      const indexInPrev = prev.findIndex((_, i) => i === rowIndex);

      if (JSON.stringify(updatedRow) === JSON.stringify(data[rowIndex])) {
        return prev.filter((_, i) => i !== rowIndex);
      }

      if (indexInPrev !== -1) {
        const updated = [...prev];
        updated[indexInPrev] = updatedRow;
        return updated;
      }

      return [...prev, updatedRow];
    });
  };

  const isRowSelected = (row: z.infer<T>) => {
    if (checkBoxCheckKey) {
      return selectedRows.find((r) => r[checkBoxCheckKey] === row[checkBoxCheckKey]) ? true : false;
    } else {
      return selectedRows.some((r) => JSON.stringify(r) === JSON.stringify(row));
    }
  };

  const handleCheckboxChange = (row?: z.infer<T>, selectAll?: boolean, checked?: boolean) => {
    let updated: z.infer<T>[] = [];

    if (selectAll) {
      updated = checked ? [...editedData] : [];
    } else if (row) {
      updated = checked
        ? [...selectedRows, row]
        : selectedRows.filter((r) => JSON.stringify(r) !== JSON.stringify(row));
    }

    setSelectedRows(updated);
    onCheckboxCheck?.(updated);
  };

  const isAllSelected = editedData.length > 0 && selectedRows.length === editedData.length;

  return (
    <div className={clsx("w-full overflow-hidden", classParent)}>
      <div className="overflow-x-auto -mx-4 px-4">
        <Table className={cn("!border-separate !border-spacing-0", fixedLayout && "table-fixed", "w-full")}>
          <TableHeader className={showHeading ? "" : "collapse"}>
            <TableRow className="hover:bg-white border-none">
              {showCheckbox && (
                <TableCell
                  className={cn("py-3 sticky left-0 z-10 bg-tableHeader", sidebarTable ? "px-8" : "")}
                >
                  <div className="flex items-center">
                    <Checkbox
                      className={cn("border-border cursor-pointer")}
                      checked={isAllSelected}
                      onCheckedChange={(checked) =>
                        handleCheckboxChange(undefined, true, checked === true)
                      }
                    />
                  </div>
                </TableCell>
              )}
              {columns.map((col, colIdx) => {
                const isSticky = col.sticky ?? colIdx === 0;
                const isSortable = col.sortable;
                const isActive = sortBy === col.key;
                const width = parentWidths[col.key as string];
                const arrow =
                  isActive && sortDirection ? (
                    sortDirection === "asc" ? (
                      "▲"
                    ) : (
                      "▼"
                    )
                  ) : (
                    <Assets.SortBoth />
                  );

                return (
                  <TableHead
                    key={col.key as string}
                    className={cn(
                      "cursor-pointer select-none py-3 bg-tableHeader text-sm text-tableHeaderText border-none font-bold",
                      isSortable && "hover:text-primary",
                      isSticky && "sticky bg-white z-20",
                      isSticky &&
                      `${col.stickyPosition ?? "left"}-${col.stickyOffset ?? (showCheckbox ? 48 : 0)}`,
                      width && `w-[${width}px] min-w-[${width}px]`,
                      col.paddingRight && !width && `pr-[${col.paddingRight}px]`,
                      col.paddingLeft && !width && `pl-[${col.paddingLeft}px]`,
                      col.className
                    )}
                    onClick={() => {
                      if (!isSortable) return;
                      const newDir = isActive && sortDirection === "asc" ? "desc" : "asc";
                      onSortChange?.(col.key as string, newDir);
                    }}
                  >
                    <div className="w-full items-center gap-1 text-disabledDark flex">
                      {col.label}
                      {isSortable && <span className="text-xs">{arrow}</span>}
                      {col.customHeaderComponent}
                    </div>
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          {showBody && (
            <>
              {editedData.length === 0 || data.length === 0 ? (
                <TableBody>
                  <TableRow>
                    <TableCell
                      colSpan={columns.length + (showCheckbox ? 1 : 0)}
                      className="text-center py-6 font-bold text-lg text-disabledDark"
                    >
                      {emptyMsg ? emptyMsg : "No Data Found"}
                    </TableCell>
                  </TableRow>
                </TableBody>
              ) : (
                <TableBody>
                  {editedData.map((row, idx) => {
                    const isExpanded = Boolean(customRowRenderer?.(row, idx));
                    // const showExpandedBorder = expandedRowStyle && isExpanded;
                    const showHighlight = row?.showHighlight ?? false;
                    return (
                      <React.Fragment key={idx}>
                        <TableRow
                          key={idx}
                          className={cn(
                            "h-15 hover:bg-primary-foreground border-0 text-disabledDark",
                            (Array.isArray(selectedRow)
                              ? selectedRow.some((r) => JSON.stringify(r) === JSON.stringify(row))
                              : JSON.stringify(row) === JSON.stringify(selectedRow)) &&
                            "bg-selectedBorder/8",
                            showHighlight && "bg-[#E841410D]"
                          )}
                          onClick={() => rowOnClick?.(row)}
                        >
                          {showCheckbox && (
                            <TableCell
                              className={cn(
                                "py-3 sticky left-0 z-10",
                                // idx % 2 === 0 ? "bg-white" : "bg-background"
                                sidebarTable ? "px-8" : "",
                                (Array.isArray(selectedRow)
                                  ? selectedRow.some((r) => JSON.stringify(r) === JSON.stringify(row))
                                  : JSON.stringify(row) === JSON.stringify(selectedRow)) &&
                                "bg-selectedBorder/8"
                              )}
                            >
                              <div className="flex items-center">
                                <Checkbox
                                  className="border-border cursor-pointer"
                                  checked={isRowSelected(row)}
                                  onCheckedChange={(checked) =>
                                    handleCheckboxChange(row, false, checked === true)
                                  }
                                />
                              </div>
                            </TableCell>
                          )}
                          {columns.map((col, colIdx) => {
                            const isSticky = col.sticky ?? colIdx === 0;
                            const isEditableCell = isEditable && editableColumns.includes(col.key);
                            const width = parentWidths[col.key as string];

                            return (
                              <TableCell
                                key={col.key as string}
                                ref={(el) => {
                                  if (!isChild) {
                                    parentCellRefs.current[col.key as string] = el;
                                  }
                                }}
                                className={cn(
                                  "relative py-3 bg-white overflow-hidden",
                                  colIdx === 0 &&
                                  !disableExpandBorder &&
                                  isExpanded &&
                                  "border-t border-l border-black rounded-tl-[10px]",
                                  !disableExpandBorder && isExpanded && "border-t border-black",
                                  !disableExpandBorder &&
                                  isExpanded &&
                                  colIdx === columns.length - 1 &&
                                  "border-t border-r border-black rounded-tr-[10px]",
                                  colIdx === 0 &&
                                  row?.showRowMark &&
                                  "before:absolute before:left-0 before:top-[7px] before:bottom-[7px] before:w-1.5 before:bg-[#F98181]",
                                  isSticky && "sticky bg-white z-10",
                                  isSticky &&
                                  `${col.stickyPosition ?? "left"}-${col.stickyOffset ?? (showCheckbox ? 48 : 0)}`,
                                  width && `w-[${width}px] min-w-[${width}px]`,
                                  col.paddingRight && !width && `pr-[${col.paddingRight}px]`,
                                  col.paddingLeft && !width && `pl-[${col.paddingLeft}px]`,
                                  showHighlight && "bg-[#E841410D]",
                                  (Array.isArray(selectedRow)
                                    ? selectedRow.some((r) => JSON.stringify(r) === JSON.stringify(row))
                                    : JSON.stringify(row) === JSON.stringify(selectedRow)) &&
                                  "bg-selectedBorder/8",
                                  col.className
                                )}
                              >
                                {isEditableCell ? (
                                  <input
                                    className="w-full text-sm border border-foreground rounded-md px-2 py-2.5 focus:outline-none focus:ring-foreground focus:border-foreground"
                                    value={String(row[col.key] ?? "")}
                                    onChange={(e) => handleInputChange(idx, col.key, e.target.value)}
                                  />
                                ) : col.render ? (
                                  col.render(row[col.key], row, idx)
                                ) : (
                                  row[col.key]
                                )}
                              </TableCell>
                            );
                          })}
                        </TableRow>
                        {idx !== editedData.length - 1 && (
                          <TableRow
                            className={cn(
                              "p-0 border-0"
                              //  hoverRowbg ? "hover:bg-[#fff5e9]" : "",
                            )}
                          >
                            <TableCell
                              className={cn("p-0", sidebarTable ? "px-6" : "")}
                              colSpan={columns.length + (showCheckbox ? 1 : 0)}
                            >
                              <div className={cn("h-px bg-border -mx-4")}></div>
                            </TableCell>
                          </TableRow>
                        )}
                        {customRowRenderer?.(row, idx)}
                      </React.Fragment>
                    );
                  })}
                </TableBody>
              )}
            </>
          )}
        </Table>
      </div>
    </div>
  );
}

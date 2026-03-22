"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@app/components/ui/select";
import { z } from "zod";

// ✅ Step 1: Define schema for the props that come from parent
const paginationSchema = z.object({
  total: z.number().int().nonnegative(),
  startRecord: z.number().int().min(0),
  endRecord: z.number().int().min(0),
  currentPage: z.number().int().min(1),
  pageSize: z.number().int().min(1).optional(),
});

// ✅ Step 2: Define props type separately to include functions
type PaginationProps = z.infer<typeof paginationSchema> & {
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};

export function PaginationControl({
  total,
  startRecord,
  endRecord,
  currentPage,
  pageSize: propPageSize,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  // ✅ Step 3: Use internal pageSize state
  const pageSizeOptions = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  // const [pageSize, setPageSize] = useState<number>(10);
  const [pageSize, setPageSize] = useState<number>(propPageSize ?? 10);

  useEffect(() => {
    if (propPageSize !== undefined) {
      setPageSize(propPageSize);
    }
  }, [propPageSize]);

  const totalPages = Math.ceil(total / pageSize);
  const safeEndRecord = endRecord ?? 0; //Math.min(endRecord, total);

  return (
    <div className="flex items-center justify-between gap-2 p-2 text-sm">
      {/* Left: pagination arrows & range */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="text-gray-600 hover:text-black disabled:cursor-not-allowed disabled:text-gray-300"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="text-gray-600 hover:text-black disabled:cursor-not-allowed disabled:text-gray-300"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        <span className="w-12">{`${startRecord}-${safeEndRecord} of ${total}`}</span>
      </div>

      {/* Right: Page size selector */}
      <div className="flex items-center gap-2">
        <Select
          value={String(pageSize)}
          onValueChange={(val) => {
            onPageSizeChange(Number(val));
            setPageSize(Number(val));
          }}
        >
          <SelectTrigger className="w-s border-0 shadow-none focus:ring-0 focus:outline-none">
            <SelectValue placeholder="Rows / page" />
          </SelectTrigger>
          <SelectContent className="border-1 rounded-md w-[120px] z-100" showSearch={false}>
            {pageSizeOptions.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size} / Page
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

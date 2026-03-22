import { JSX, useState } from "react";
import { z } from "zod";
import { Column } from "@app/models/componentSchema";
import { DataTable } from "@app/components/common";
import { customerSchema } from "../(services)/type";

export type Customer = z.infer<typeof customerSchema>;

type Props<T extends z.ZodTypeAny> = {
  isEditMode?: boolean;
  setUpdatedRows?: React.Dispatch<React.SetStateAction<Customer[]>>;
  columns: Column<T>[];
  data: z.infer<T>[];
  isCheckBox?: boolean;
  disableRowStripe?: boolean;
  sidebarTable?: boolean;
  showHeading?: boolean;
  sort?: {
    by: string | null;
    direction: "asc" | "desc" | null;
  };
  setSort?: React.Dispatch<
    React.SetStateAction<{
      by: string | null;
      direction: "asc" | "desc" | null;
    }>
  >;
  customRowRenderer?: (row: z.infer<T>) => React.ReactNode | null;
};

function CustomerDataTable<T extends z.ZodTypeAny>({
  isEditMode,
  setUpdatedRows,
  columns,
  data,
  isCheckBox = false,
  disableRowStripe = true,
  showHeading = true,
  sidebarTable,
  sort,
  customRowRenderer,
  setSort,
}: Props<T>) {
  // type OrderContract = z.infer<typeof customerSchema>;
  const [sortBy, setSortBy] = useState<string | null>();
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>("asc");

  const handleSortChange = (column: string, direction: "asc" | "desc") => {
    setSortBy(column);
    setSortDirection(direction);
    setSort?.({ by: column, direction });
  };

  const onCheckboxCheck = (data: Customer[]) => {
  };

  return (
    <div>
      <DataTable
        columns={columns}
        data={data}
        sortBy={sort?.by}
        sortDirection={sort?.direction}
        onSortChange={handleSortChange}
        showCheckbox={isCheckBox}
        onCheckboxCheck={onCheckboxCheck}
        disableRowStripe={disableRowStripe}
        sidebarTable={sidebarTable}
        customRowRenderer={customRowRenderer}
        showHeading={showHeading}
      />
    </div>
  );
}

export default CustomerDataTable;

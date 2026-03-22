//data table column schema
import { z } from "zod";

export type Column<T extends z.ZodTypeAny> = {
  key: keyof z.infer<T> | string;
  label: string | React.ReactNode;
  render?: (value: any, row: z.infer<T>, idx?: number) => React.ReactNode;
  sortable?: boolean;
  optional?: boolean;
  className?:string;
  customHeaderComponent?:React.ReactNode;
  sticky?: boolean | null;       // enable sticky
  stickyPosition?: "left" | "right";  // default: left
  stickyOffset?: number;     // default: 0 (px)
  paddingRight?: number;     // default: 0 (px)
  paddingLeft?: number;     // default: 0 (px)
  show?: boolean;
};

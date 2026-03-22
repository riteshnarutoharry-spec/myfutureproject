import { z } from "zod";
import { FC } from "react";
import { cn } from "@app/lib/utils";

const cardSchema = z.object({
  label: z.string(),
  count: z.union([z.string(), z.number()]),
  color: z.string().optional(),
});

type CardProps = z.infer<typeof cardSchema>;

export const Card: FC<CardProps> = ({ label, count, color }) => {
  return (
    <div className="flex-1 min-w-[140px] p-4 bg-white rounded-md ">
      <p className="text-sm text-gray-600">{label}</p>
      <p className={cn("text-xl font-bold", color)}>{count}</p>
    </div>
  );
};

"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { cn } from "@app/lib/utils";

/* -------------------- NO CHANGE TO EXISTING API -------------------- */

function Popover(props: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger(props: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "bg-popover text-popover-foreground",
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
          "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          "data-[side=bottom]:slide-in-from-top-2",
          "data-[side=left]:slide-in-from-right-2",
          "data-[side=right]:slide-in-from-left-2",
          "data-[side=top]:slide-in-from-bottom-2",
          "z-50 w-72 rounded-md border p-4 shadow-md outline-hidden",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}

function PopoverAnchor(props: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

/* -------------------- NEW: HOVER POPOVER (NON-BREAKING) -------------------- */

export const HoverPopover = ({
  trigger,
  children,
  align = "center",
  sideOffset = 4,
  className,
  side = 'bottom',
  disabled = false,
  disableIndicator = false,
  indicatorStyle
}: {
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: "start" | "center" | "end";
  sideOffset?: number;
  className?: string;
  side?: "bottom" | "top" | "right" | "left",
  disabled?: boolean;
  disableIndicator?: boolean;
  indicatorStyle?: {
    stroke?: string,
    fill?: string
  }
}) => {
  const [open, setOpen] = React.useState(false);

  const show = () => setOpen(true);
  const hide = () => setOpen(false);

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild className="cursor-pointer" onMouseEnter={() => { if (!disabled) show() }} onMouseLeave={() => { if (!disabled) hide() }} disabled={true}>
        {trigger}
      </PopoverPrimitive.Trigger>

      <PopoverContent
        align={align}
        sideOffset={sideOffset}
        side={side}
        onMouseEnter={show}
        onMouseLeave={hide}
        className={className}
      >
        {children}
        {!disableIndicator && <PopoverPrimitive.Arrow stroke={indicatorStyle?.stroke ? indicatorStyle?.stroke : ""}
          className={cn(
            `${indicatorStyle?.fill ? indicatorStyle?.fill : "fill-black"} h-2 w-4`
          )}
        />}
      </PopoverContent>
    </PopoverPrimitive.Root>
  );
};

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };

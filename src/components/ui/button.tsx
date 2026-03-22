import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@app/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
        destructive:
          "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
        ghost:
          "hover:bg-submitButton hover:text-primary-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
        gradient:
          "text-white shadow-xs relative overflow-hidden bg-gradient-to-r",
        submit:
          "text-white shadow-xs relative overflow-hidden bg-submitButton hover:bg-submitButton/80 cursor-pointer",
        cancel:
          "text-submitButton shadow-xs relative overflow-hidden bg-transparent border-1 border-submitButton cursor-pointer",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
      },
    },
    compoundVariants: [
      {
        variant: "gradient",
        className:
          "before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:to-white/20 before:opacity-0 hover:before:opacity-100 before:transition-opacity",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

interface ButtonProps
  extends React.ComponentProps<"button">,
  VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  gradientFrom?: string;
  gradientTo?: string;
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  gradientFrom = "from-primary",
  gradientTo = "to-secondary",
  style,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  const isFromTwClass = gradientFrom?.startsWith("from-");
  const isToTwClass = gradientTo?.startsWith("to-");
  const gradientClasses =
    variant === "gradient"
      ? `bg-gradient-to-r ${isFromTwClass ? gradientFrom : `from-[${gradientFrom}]`
      } ${isToTwClass ? gradientTo : `to-[${gradientTo}]`}`
      : "";
  const gradientStyle =
    variant === "gradient" && (!isFromTwClass || !isToTwClass)
      ? {
        backgroundImage: `linear-gradient(to right, ${isFromTwClass ? "" : gradientFrom}, ${isToTwClass ? "" : gradientTo})`,
        ...style,
      }
      : style;

  return (
    <Comp
      data-slot="button"
      className={cn(
        buttonVariants({ variant, size }),
        gradientClasses,
        className
      )}

      {...props}
    />
  );
}

export { Button, buttonVariants };

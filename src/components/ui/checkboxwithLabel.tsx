"use client";

import React, {
  forwardRef,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@app/lib/utils";
import { Assets } from "../assets";

export interface CheckboxProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: React.ReactNode;
  indeterminate?: boolean;
  wrapperClassName?: string;
  width?: string;
  height?: string;
  fontSize?: string;
  fontWeight?: string;
}

export const CheckboxWithLabel = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      className,
      wrapperClassName,
      label,
      indeterminate = false,
      disabled,
      width = "16px",
      height = "16px",
      style,
      checked,
      defaultChecked,
      fontSize = "14px",
      fontWeight = "400",
      onChange,
      ...props
    },
    ref
  ) => {
    const internalRef = useRef<HTMLInputElement>(null);
    const resolvedRef =
      (ref as React.RefObject<HTMLInputElement>) || internalRef;

    // ✅ Controlled + uncontrolled support
    const [internalChecked, setInternalChecked] = useState(
      checked ?? defaultChecked ?? false
    );

    useEffect(() => {
      if (checked !== undefined) {
        setInternalChecked(checked);
      }
    }, [checked]);

    // ⭐ Indeterminate support
    useEffect(() => {
      if (resolvedRef.current) {
        resolvedRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate, resolvedRef]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (checked === undefined) {
        setInternalChecked(e.target.checked);
      }
      onChange?.(e);
    };

    const sizeClass = `w-[${width}] h-[${height}]`;

    const checkedClasses = internalChecked
      ? "border border-[var(--selectedBorder)] bg-[var(--selectedBorder)]"
      : "border border-[#909090] bg-white";

    const labelStyle = `text-[${fontSize}] font-[${fontWeight}]`;

    return (
      <label
        className={cn(
          "group inline-flex items-center gap-2 select-none",
          disabled ? "cursor-not-allowed" : "cursor-pointer",
          wrapperClassName
        )}
      >
        <input
          ref={resolvedRef}
          type="checkbox"
          disabled={disabled}
          checked={internalChecked}
          onChange={handleChange}
          className="peer sr-only"
          {...props}
        />

        <span
          className={cn(
            "flex shrink-0 items-center justify-center rounded-[4px] shadow-xs transition-all",
            "peer-focus-visible:ring-[3px] peer-focus-visible:border-ring peer-focus-visible:ring-ring/50",
            "peer-disabled:opacity-50 peer-disabled:border-disabledDark",
            sizeClass,
            checkedClasses,
            className
          )}
        >
          {/* Tick icon */}
          <span
            className={cn(
              "transition-all",
              internalChecked
                ? "opacity-100 scale-100"
                : "opacity-0 scale-75"
            )}
          >
            <Assets.TickIcon />
          </span>
        </span>

        {label && <span className={labelStyle}>{label}</span>}
      </label>
    );
  }
);

CheckboxWithLabel.displayName = "CheckboxWithLabel";

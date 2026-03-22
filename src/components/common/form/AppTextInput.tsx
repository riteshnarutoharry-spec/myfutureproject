"use client";

import { Input } from "@app/components/ui/input";
import { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { X, Eye, EyeOff } from "lucide-react";
import { cn } from "@app/lib/utils";
import { Control, useController, useForm } from "react-hook-form";
import z from "zod";
import { Spinner } from "../Loader";
import { sanitizeInput } from "@app/lib/security/sanitization";

export type AppTextInputProps = {
  label?: string;
  value?: string;
  onChange?: (val: string) => void;
  validation?: {
    required?: boolean;
    maxLength?: number;
    pattern?: RegExp;
    upperCase?: boolean;
  };
  left?: ReactNode;
  right?: ReactNode;
  type?: string;
  name?: string;
  control?: Control<any>;
  className?: string;
  disabled?: boolean
  config?: {
    allow?: 'text' | 'number';
    specialChars?: boolean;
    space?: boolean;
    mobileOrEmail?: boolean;
  };
  isLoading?: boolean;
  onBlur?: () => void;
};

export function AppTextInput({
  label = "Field",
  value = "",
  onChange,
  validation = {},
  left,
  right,
  type = "text",
  name,
  control,
  className,
  disabled = false,
  config = { specialChars: true, space: true },
  isLoading = false,
  onBlur
}: AppTextInputProps) {
  const { control: fallbackControl } = useForm();
  const isControlled = !!(name && control);
  const usedControl = control ?? fallbackControl;

  const controller = useController({
    name: name || "",
    control: usedControl,
    rules: {
      required: validation.required ? `${label} is required` : false,
      maxLength: validation.maxLength,
      pattern: validation.pattern,
      validate: config.mobileOrEmail
        ? (value: string) => {
          if (!value) return true;

          const isNumber = /^[0-9]+$/.test(value);

          if (isNumber) {
            return value.length === 10 || "Mobile number must be 10 digits";
          }

          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          return emailRegex.test(value) || "Enter a valid email address";
        }
        : undefined,
    },
  });

  const rhfValue = controller.field?.value ?? "";
  const rhfOnChange = controller.field?.onChange;
  const rhfOnBlur = controller.field?.onBlur;
  const rhfError = controller.fieldState?.error?.message;

  const [localValue, setLocalValue] = useState<string | number>(value ?? "");
  const [localError, setLocalError] = useState<string>("");
  const [isFocused, setIsFocused] = useState(false);
  const [isLabelOverflowing, setIsLabelOverflowing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const labelRef = useRef<HTMLLabelElement>(null);

  const isPasswordType = type === "password";
  const inputType = isPasswordType && showPassword ? "text" : type;

  const schema = useMemo(() => {
    let s = z.string();
    if (validation.required) s = s.min(1, `${label} is required`);
    if (validation.maxLength)
      s = s.max(
        validation.maxLength,
        `${label} must be ≤ ${validation.maxLength} characters`
      );
    if (validation.pattern)
      s = s.regex(validation.pattern, `${label} is invalid`);
    return s;
  }, [validation, label]);

  const validateLocal = (val: string) => {
    const result = schema.safeParse(val);
    setLocalError(result.success ? "" : result.error.issues[0]?.message || "");
  };

  const filterInput = (val: string): string => {
    let filtered = val;

    // Build the regex pattern based on config
    if (config.allow === 'number') {
      // ✅ FIXED: Include space in pattern if space is allowed
      const spacePattern = config.space !== false ? '\\s' : '';
      filtered = filtered.replace(new RegExp(`[^0-9${spacePattern}]`, 'g'), '');
    } else if (config.allow === 'text') {
      // ✅ FIXED: Include space in pattern if space is allowed
      const spacePattern = config.space !== false ? '\\s' : '';
      filtered = filtered.replace(new RegExp(`[^a-zA-Z${spacePattern}]`, 'g'), '');
    } else {
      // When allow is not specified - allow both text and numbers

      // Handle special characters first
      if (config.specialChars === false) {
        const spacePattern = config.space !== false ? '\\s' : '';
        filtered = filtered.replace(new RegExp(`[^a-zA-Z0-9${spacePattern}]`, 'g'), '');
      }

      // Then handle spaces separately if needed
      if (config.space === false) {
        filtered = filtered.replace(/\s/g, '');
      }
    }

    return filtered;
  };


  const currentValue = isControlled ? rhfValue : localValue;
  const currentError = isControlled ? rhfError : localError;


  useEffect(() => {
    if (currentError && currentValue) {
      rhfOnChange(currentValue);
    }
  }, [currentError, currentValue])

  const inputRef = useRef<HTMLInputElement>(null);
  const handleChange = (val: string) => {
    const input = inputRef.current;

    let start = input?.selectionStart ?? 0;
    let processedValue: any = filterInput(val);

    // mobile Number
    if (config.mobileOrEmail) {
      const isNumber = /^[0-9]+$/.test(processedValue);
      if (isNumber && processedValue.length > 10) {
        processedValue = processedValue.slice(0, 10);
      }
    }

    if (validation.upperCase) {
      processedValue = processedValue.toUpperCase();
    }

    const sanitized = sanitizeInput(String(processedValue));
    processedValue = (type === "number" && sanitized !== "") ? Number(sanitized) : sanitized;

    const diff = val.length - processedValue.length;
    start = start - diff;
    if (start < 0) start = 0;
    if (start > processedValue.length) start = processedValue.length;

    if (isControlled) {
      rhfOnChange(processedValue);
    } else {
      setLocalValue(processedValue);
      onChange?.(processedValue);
      validateLocal(processedValue);
    }

    requestAnimationFrame(() => {
      try {
        input?.setSelectionRange(start, start);
      } catch { }
    });
  };

  const handleBlur = () => {
    if (onBlur) {
      onBlur();
    } else {
      if (isControlled) {
        rhfOnBlur?.();
      } else {
        validateLocal(currentValue);
      }
    }
    setIsFocused(false);
  };

  useEffect(() => {
    const checkOverflow = () => {
      if (labelRef.current) {
        const isOverflow = labelRef.current.scrollWidth > labelRef.current.clientWidth;
        setIsLabelOverflowing(isOverflow);
      }
    };

    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [label, currentValue, isFocused]);
  const [inputKey, setInputKey] = useState(0);

  useEffect(() => {
  if (!isFocused) {
    setInputKey((k) => k + 1);
  }
}, [currentValue]);

  return (
    <div className="w-full">
      <div className={cn("relative flex items-center border border-border rounded-lg px-3 h-11 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition", className)}>
        {left && <div className="mr-2 text-muted-foreground flex-shrink-0">{left}</div>}

        <Input
          key={inputKey}
          ref={inputRef}
          maxLength={validation.maxLength}
          id={label}
          name={name}
          value={currentValue ? currentValue : undefined}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={handleBlur}
          placeholder=" "
          disabled={disabled}
          className={cn(
            "peer flex-1 !border-none !bg-transparent !shadow-none !p-0 !rounded-none placeholder-transparent focus-visible:outline-none focus-visible:ring-0 truncate",
            className
          )}
          type={inputType}
        />

        {right && <div className="ml-2 text-muted-foreground shrink-0">{right}</div>}

        {isLoading && <Spinner />}

        {isPasswordType && currentValue && !disabled && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="ml-2 text-muted-foreground hover:text-foreground flex-shrink-0"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}

        {(currentValue && !isControlled && !disabled && !isPasswordType) ? (
          <button
            type="button"
            onClick={() => handleChange("")}
            className="ml-2 text-muted-foreground hover:text-foreground flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        ) : <></>}

        <label
          ref={labelRef}
          htmlFor={label}
          className={cn(
            "absolute px-1 transition-all duration-200 pointer-events-none truncate max-w-[calc(100%-2rem)]",
            currentValue || isFocused
              ? "-top-2 text-xs text-foreground left-3 bg-primary-foreground"
              : left
                ? "top-2.5 text-sm text-muted-foreground left-10 bg-transparent"
                : "top-2.5 text-sm text-muted-foreground left-3 bg-transparent",
            "peer-focus:-top-2 peer-focus:text-xs peer-focus:text-foreground peer-focus:left-3 peer-focus:bg-primary-foreground"
          )}
        >
          {label}
          {validation?.required && (
            <span className="text-destructive ml-0.5">*</span>
          )}
        </label>
      </div>

      {currentError && (
        <p className="mt-1 text-sm text-destructive">{currentError}</p>
      )}
    </div>
  );
}

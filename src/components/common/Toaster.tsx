"use client";

import React, { useState, useEffect } from "react";
import { cn } from "@app/lib/utils";

type ToastType = "success" | "warning" | "danger" | "info" | "error";

export type CustomToastProps = {
  id?: string;
  type: ToastType;
  title?: string;
  description?: React.ReactNode;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  isOnlyGlobalErr?: boolean;
};

let toastCount = 0;
type ToastListener = (toast: CustomToastProps) => void;
type DismissListener = (id?: string) => void;

let addToastListener: ToastListener | null = null;
let dismissToastListener: DismissListener | null = null;

export const toast = {
  custom: ({ isOnlyGlobalErr = false, ...props }: CustomToastProps) => {
    if (addToastListener) {
      if (props.type === "danger" && !isOnlyGlobalErr) return;

      addToastListener({ ...props, isOnlyGlobalErr, id: props.id || String(++toastCount) });
    }
  },
  success: (title: string, opts?: Partial<CustomToastProps>) =>
    toast.custom({ type: "success", title, ...opts }),
  error: (title: string, opts?: Partial<CustomToastProps>) =>
    toast.custom({ type: "danger", title, ...opts }),
  info: (title: string, opts?: Partial<CustomToastProps>) =>
    toast.custom({ type: "info", title, ...opts }),
  warning: (title: string, opts?: Partial<CustomToastProps>) =>
    toast.custom({ type: "warning", title, ...opts }),
  dismiss: (id?: string) => {
    if (dismissToastListener) dismissToastListener(id);
  },
};

export const dismissAllToasts = () => toast.dismiss();

export function ToasterProvider() {
  const [toasts, setToasts] = useState<CustomToastProps[]>([]);

  useEffect(() => {
    (window as any).toast = toast;

    addToastListener = (t) => {
      setToasts((prev) => {
        // Remove any toast with the same description or title
        const filtered = prev.filter(
          (toast) => (toast.description ?? toast.title) !== (t.description ?? t.title)
        );
        // Add the new toast at the end
        return [...filtered, t];
      });
    };
    dismissToastListener = (id) => {
      if (id) setToasts((prev) => prev.filter((t) => t.id !== id));
      else setToasts([]);
    };
    return () => {
      addToastListener = null;
      dismissToastListener = null;
    };
  }, []);

  const baseColors = {
    success: {
      bg: "bg-activeGreen",
      text: "text-primary-foreground",
      button:
        "bg-activeGreen border border-disabledDark hover:bg-activeGreen text-primary-foreground",
    },
    warning: {
      bg: "bg-toastWarning",
      text: "text-primary-foreground",
      button:
        "bg-toastDanger border border-disabledDark hover:bg-toastDanger text-primary-foreground",
    },
    danger: {
      bg: "bg-toastDanger",
      text: "text-primary-foreground",
      button:
        "bg-toastDanger border border-disabledDark hover:bg-toastDanger text-primary-foreground",
    },
    error: {
      bg: "bg-toastDanger",
      text: "text-primary-foreground",
      button:
        "bg-toastDanger border border-disabledDark hover:bg-toastDanger text-primary-foreground",
    },
    info: {
      bg: "bg-primary",
      text: "text-primary-foreground",
      button: "bg-primary border border-disabledDark hover:bg-primary text-primary-foreground",
    },
  };

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => {
        const colors = baseColors[t.type] || baseColors.info;

        // Auto-dismiss
        if (t.duration !== Infinity && t.duration !== 0) {
          setTimeout(() => toast.dismiss(t.id), t.duration || 4000);
        }

        return (
          <div
            key={t.id}
            className={cn(
              "w-[350px] sm:w-[435px] p-4 rounded-md shadow-lg relative flex flex-col gap-2 pointer-events-auto transition-all animate-in slide-in-from-bottom flex-shrink-0",
              colors.bg
            )}
          >
            <div className="flex items-center justify-between">
              <div className="text-md font-semibold text-primary-foreground">{t.title}</div>
              <button
                onClick={() => toast.dismiss(t.id)}
                className="text-sm font-bold text-primary-foreground cursor-pointer opacity-80 hover:opacity-100"
              >
                ✕
              </button>
            </div>

            {t.description && (
              <div className="text-sm text-primary-foreground/90">{t.description}</div>
            )}

            {t.action && (
              <div className="flex justify-end items-center mt-1">
                <button
                  className={cn("text-sm px-3 py-1 rounded cursor-pointer", colors.button)}
                  onClick={() => {
                    t.action?.onClick();
                    toast.dismiss(t.id);
                  }}
                >
                  {t.action.label}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Toaster(props: CustomToastProps) {
  toast.custom(props);
}

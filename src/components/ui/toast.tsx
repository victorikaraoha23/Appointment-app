"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const TOAST_LIMIT = 5;
const TOAST_REMOVE_DELAY = 4000;

type Toast = {
  id: string;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  variant?: "default" | "destructive" | "success";
};

type ToastState = {
  toasts: Toast[];
};

const toastTypes = {
  default: "bg-card text-card-foreground border border-input",
  destructive:
    "bg-destructive text-destructive-foreground border border-destructive",
  success:
    "bg-emerald-500/10 text-emerald-700 border border-emerald-200/50",
};

let count = 0;
function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

export function ToastProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = React.useState<ToastState>({ toasts: [] });

  const toast = React.useCallback(
    ({ title, description, action, variant = "default" }: Omit<Toast, "id">) => {
      const id = genId();
      setState((prev) => {
        const newToasts = [...prev.toasts, { id, title, description, action, variant }];
        return { toasts: newToasts.slice(-TOAST_LIMIT) };
      });
      setTimeout(() => {
        setState((prev) => ({
          toasts: prev.toasts.filter((t) => t.id !== id),
        }));
      }, TOAST_REMOVE_DELAY);
      return id;
    },
    []
  );

  const dismiss = React.useCallback((id: string) => {
    setState((prev) => ({
      toasts: prev.toasts.filter((t) => t.id !== id),
    }));
  }, []);

  return (
    <ToastContext.Provider value={{ toast, dismiss, toasts: state.toasts }}>
      {children}
      <div
        className={cn(
          "fixed top-5 right-5 z-50 flex flex-col gap-2 pointer-events-none sm:top-5"
        )}
      >
        {state.toasts.map((toast) => {
          const variantClass =
            toastTypes[toast.variant ?? "default"];
          return (
            <Toast
              key={toast.id}
              toast={toast}
              onDismiss={() => dismiss(toast.id)}
              variantClass={variantClass}
            />
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

const ToastContext = React.createContext<{
  toast: (props: Omit<Toast, "id">) => string;
  dismiss: (id: string) => void;
  toasts: Toast[];
} | null>(null);

function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}

export { useToast };

interface ToastProps {
  toast: Toast;
  onDismiss: () => void;
  variantClass: string;
}

function Toast({ toast, onDismiss, variantClass }: ToastProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-4 w-full max-w-sm border p-4 rounded-lg shadow-lg backdrop-blur",
        variantClass
      )}
    >
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-3">
          {toast.variant === "success" && (
            <span className="text-emerald-500">✅</span>
          )}
          {toast.variant === "destructive" && (
            <span className="text-rose-500">❌</span>
          )}
          <div className="flex flex-col gap-1">
            {toast.title && (
              <h4 className="text-sm font-semibold text-foreground">
                {toast.title}
              </h4>
            )}
            {toast.description && (
              <p className="text-xs text-muted-foreground">
                {toast.description}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={onDismiss}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          aria-label="Dismiss"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    </div>
  );
}

"use client";

import { useEffect } from "react";

import { CheckCircle2, CircleAlert, Info } from "lucide-react";

import { useToastStore } from "@/store/toast-store";

const variantStyles = {
  default: {
    icon: Info,
    className: "border-[var(--color-border)] bg-white",
  },
  success: {
    icon: CheckCircle2,
    className:
      "border-[color-mix(in_srgb,var(--color-suggestion)_30%,white)] bg-[color-mix(in_srgb,var(--color-suggestion)_8%,white)]",
  },
  error: {
    icon: CircleAlert,
    className:
      "border-[color-mix(in_srgb,var(--color-critical)_30%,white)] bg-[color-mix(in_srgb,var(--color-critical)_8%,white)]",
  },
};

export function Toaster() {
  const { toasts, remove } = useToastStore();

  useEffect(() => {
    const timers = toasts.map((toast) =>
      window.setTimeout(() => remove(toast.id), 3000),
    );

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [remove, toasts]);

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-[min(360px,calc(100vw-32px))] flex-col gap-3">
      {toasts.map((toast) => {
        const style = variantStyles[toast.variant ?? "default"];
        const Icon = style.icon;

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-2xl border px-4 py-3 shadow-lg ${style.className}`}
          >
            <div className="flex gap-3">
              <Icon className="mt-0.5 h-5 w-5 text-[var(--color-primary)]" />
              <div className="space-y-1">
                <div className="text-sm font-semibold text-[var(--color-text)]">
                  {toast.title}
                </div>
                {toast.description ? (
                  <div className="text-xs leading-5 text-[var(--color-text-muted)]">
                    {toast.description}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

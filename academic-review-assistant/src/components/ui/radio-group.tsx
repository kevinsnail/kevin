"use client";

import { cn } from "@/lib/utils";

interface Option {
  value: string;
  label: string;
  description?: string;
}

interface RadioGroupProps {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  className?: string;
}

export function RadioGroup({
  value,
  onChange,
  options,
  className,
}: RadioGroupProps) {
  return (
    <div className={cn("grid gap-3", className)}>
      {options.map((option) => {
        const checked = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-2xl border px-4 py-3 text-left transition-colors",
              checked
                ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)]"
                : "border-[var(--color-border)] bg-white hover:bg-[var(--color-surface-alt)]",
            )}
          >
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  "mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                  checked
                    ? "border-[var(--color-accent)]"
                    : "border-[var(--color-border)]",
                )}
              >
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    checked ? "bg-[var(--color-accent)]" : "bg-transparent",
                  )}
                />
              </span>
              <span className="space-y-1">
                <span className="block text-sm font-semibold text-[var(--color-text)]">
                  {option.label}
                </span>
                {option.description ? (
                  <span className="block text-xs leading-5 text-[var(--color-text-muted)]">
                    {option.description}
                  </span>
                ) : null}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

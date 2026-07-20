"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "outline"
  | "success";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-primary)] text-white hover:bg-[color-mix(in_srgb,var(--color-primary)_88%,black)] active:bg-[color-mix(in_srgb,var(--color-primary)_78%,black)]",
  secondary:
    "bg-[var(--color-accent)] text-white hover:bg-[color-mix(in_srgb,var(--color-accent)_88%,black)] active:bg-[color-mix(in_srgb,var(--color-accent)_78%,black)]",
  ghost:
    "bg-transparent text-[var(--color-text)] hover:bg-[var(--color-surface-alt)] active:bg-[var(--color-border)]",
  danger:
    "bg-[var(--color-critical)] text-white hover:bg-[color-mix(in_srgb,var(--color-critical)_88%,black)] active:bg-[color-mix(in_srgb,var(--color-critical)_78%,black)]",
  outline:
    "border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:bg-[var(--color-surface-alt)] active:bg-[var(--color-border)]",
  success:
    "bg-[var(--color-suggestion)] text-white hover:bg-[color-mix(in_srgb,var(--color-suggestion)_88%,black)] active:bg-[color-mix(in_srgb,var(--color-suggestion)_78%,black)]",
};

export function Button({
  className,
  children,
  variant = "primary",
  loading = false,
  disabled,
  iconLeft,
  iconRight,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55",
        variantClasses[variant],
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          <span>Loading</span>
        </span>
      ) : (
        <>
          {iconLeft}
          {children}
          {iconRight}
        </>
      )}
    </button>
  );
}

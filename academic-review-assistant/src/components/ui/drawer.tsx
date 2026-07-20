"use client";

import type { ReactNode } from "react";

import { X } from "lucide-react";

import { cn } from "@/lib/utils";

export function Drawer({
  open,
  onClose,
  title,
  children,
  side = "left",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  side?: "left" | "right";
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 md:hidden">
      <div
        className={cn(
          "absolute top-0 h-full w-[88vw] max-w-sm bg-white shadow-2xl",
          side === "left" ? "left-0" : "right-0",
        )}
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-4">
          <h3 className="text-base font-semibold text-[var(--color-text)]">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-alt)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="h-[calc(100%-65px)] overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
}

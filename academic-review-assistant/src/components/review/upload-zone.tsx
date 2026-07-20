"use client";

import type { ChangeEvent } from "react";

import { FileUp, LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";

export function UploadZone({
  onFileSelected,
  fileMeta,
  loading,
}: {
  onFileSelected: (file: File) => void;
  fileMeta?: { name: string; size: number; status: string } | null;
  loading?: boolean;
}) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  return (
    <label
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-alt)] px-6 py-10 text-center transition-colors hover:border-[var(--color-accent)] hover:bg-[color-mix(in_srgb,var(--color-accent)_5%,white)]",
        loading && "cursor-wait opacity-80",
      )}
    >
      <input
        type="file"
        accept=".docx"
        className="hidden"
        onChange={handleChange}
        disabled={loading}
      />
      {loading ? (
        <LoaderCircle className="h-8 w-8 animate-spin text-[var(--color-accent)]" />
      ) : (
        <FileUp className="h-8 w-8 text-[var(--color-accent)]" />
      )}
      <div className="space-y-1">
        <div className="text-sm font-semibold text-[var(--color-text)]">
          Upload a `.docx` paper
        </div>
        <div className="text-xs leading-5 text-[var(--color-text-muted)]">
          The system extracts title, abstract, keywords, body, and references for teacher review.
        </div>
      </div>
      {fileMeta ? (
        <div className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-left text-xs text-[var(--color-text-muted)]">
          <div className="font-semibold text-[var(--color-text)]">{fileMeta.name}</div>
          <div>{(fileMeta.size / 1024).toFixed(1)} KB</div>
          <div>Status: {fileMeta.status}</div>
        </div>
      ) : null}
    </label>
  );
}

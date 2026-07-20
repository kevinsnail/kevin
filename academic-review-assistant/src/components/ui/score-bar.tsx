import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function ScoreBar({
  label,
  value,
  benchmark,
  className,
}: {
  label: string;
  value: number;
  benchmark?: number;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-[var(--color-text)]">
          {label}
        </span>
        <div className="flex items-center gap-2">
          {typeof benchmark === "number" ? (
            <Badge>Teacher {benchmark}</Badge>
          ) : null}
          <span className="text-sm font-semibold text-[var(--color-text)]">
            {value}
          </span>
        </div>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[var(--color-surface-alt)]">
        <div
          className="h-full rounded-full bg-[var(--color-primary)]"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

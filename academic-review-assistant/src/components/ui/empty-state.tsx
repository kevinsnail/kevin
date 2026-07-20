import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";

export function EmptyState({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon?: ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      {icon}
      <h3 className="text-lg font-semibold text-[var(--color-text)]">{title}</h3>
      <p className="max-w-md text-sm leading-6 text-[var(--color-text-muted)]">
        {description}
      </p>
    </Card>
  );
}

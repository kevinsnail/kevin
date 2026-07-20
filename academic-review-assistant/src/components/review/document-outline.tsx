"use client";

import { Badge } from "@/components/ui/badge";
import type { ReviewCommentItem, SectionItem } from "@/types/review";
import { labelForSeverity } from "@/lib/utils";

export function DocumentOutline({
  sections,
  comments,
  onSelectSection,
  selectedSectionId,
}: {
  sections: SectionItem[];
  comments: ReviewCommentItem[];
  onSelectSection: (sectionId: string) => void;
  selectedSectionId?: string;
}) {
  return (
    <div className="space-y-3">
      {sections.map((section) => {
        const sectionComments = comments.filter(
          (comment) => comment.sectionId === section.id,
        );
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => onSelectSection(section.id)}
            className={`w-full rounded-2xl border px-4 py-3 text-left transition-colors ${
              selectedSectionId === section.id
                ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)]"
                : "border-[var(--color-border)] bg-white hover:bg-[var(--color-surface-alt)]"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-[var(--color-text)]">
                  {section.title}
                </div>
                <div className="mt-1 text-xs text-[var(--color-text-muted)]">
                  {section.type}
                </div>
              </div>
              <Badge>{sectionComments.length} issues</Badge>
            </div>
            {sectionComments[0] ? (
              <div className="mt-3 text-xs text-[var(--color-text-muted)]">
                Top issue: {labelForSeverity(sectionComments[0].severity)}
              </div>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

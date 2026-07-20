"use client";

import { Locate, PencilLine, ThumbsDown, ThumbsUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { labelForSeverity } from "@/lib/utils";
import type { ReviewCommentItem } from "@/types/review";

export function CommentCard({
  comment,
  onAccept,
  onReject,
  onEdit,
  onLocate,
}: {
  comment: ReviewCommentItem;
  onAccept: (comment: ReviewCommentItem) => void;
  onReject: (comment: ReviewCommentItem) => void;
  onEdit: (comment: ReviewCommentItem) => void;
  onLocate: (comment: ReviewCommentItem) => void;
}) {
  return (
    <Card className="space-y-3 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge>{comment.category.replaceAll("_", " ")}</Badge>
        <Badge>{labelForSeverity(comment.severity)}</Badge>
        <Badge>{comment.status}</Badge>
      </div>
      <div className="space-y-2 text-sm leading-6">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
            Original
          </div>
          <div className="text-[var(--color-text)]">{comment.originalText}</div>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
            Suggested Revision
          </div>
          <div className="text-[var(--color-text)]">
            {comment.revisedText || "No direct rewrite"}
          </div>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
            Rationale
          </div>
          <div className="text-[var(--color-text-muted)]">
            {comment.reason}. {comment.explanation}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="success"
          className="h-9 px-3 text-xs"
          iconLeft={<ThumbsUp className="h-3.5 w-3.5" />}
          onClick={() => onAccept(comment)}
        >
          Accept
        </Button>
        <Button
          variant="outline"
          className="h-9 px-3 text-xs"
          iconLeft={<ThumbsDown className="h-3.5 w-3.5" />}
          onClick={() => onReject(comment)}
        >
          Reject
        </Button>
        <Button
          variant="ghost"
          className="h-9 px-3 text-xs"
          iconLeft={<PencilLine className="h-3.5 w-3.5" />}
          onClick={() => onEdit(comment)}
        >
          Edit
        </Button>
        <Button
          variant="ghost"
          className="h-9 px-3 text-xs"
          iconLeft={<Locate className="h-3.5 w-3.5" />}
          onClick={() => onLocate(comment)}
        >
          Locate
        </Button>
      </div>
    </Card>
  );
}

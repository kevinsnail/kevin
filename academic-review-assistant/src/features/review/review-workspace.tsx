"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  FileOutput,
  FilePlus2,
  LayoutList,
  MessageSquareMore,
  Save,
} from "lucide-react";

import { CommentCard } from "@/components/review/comment-card";
import { DocumentOutline } from "@/components/review/document-outline";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Drawer } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Tabs } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn, labelForSeverity } from "@/lib/utils";
import { useToastStore } from "@/store/toast-store";
import type { PaperDetail, ReviewCommentItem } from "@/types/review";

function severityClass(severity: ReviewCommentItem["severity"]) {
  switch (severity) {
    case "critical":
      return "bg-[color-mix(in_srgb,var(--color-critical)_11%,transparent)] ring-1 ring-[color-mix(in_srgb,var(--color-critical)_28%,transparent)]";
    case "major":
      return "bg-[color-mix(in_srgb,var(--color-warning)_12%,transparent)] ring-1 ring-[color-mix(in_srgb,var(--color-warning)_28%,transparent)]";
    case "minor":
      return "bg-[color-mix(in_srgb,var(--color-minor)_10%,transparent)] ring-1 ring-[color-mix(in_srgb,var(--color-minor)_26%,transparent)]";
    default:
      return "bg-[color-mix(in_srgb,var(--color-suggestion)_10%,transparent)] ring-1 ring-[color-mix(in_srgb,var(--color-suggestion)_26%,transparent)]";
  }
}

type ViewMode = "original" | "revised" | "compare";

export function ReviewWorkspace({
  initialPaper,
}: {
  initialPaper: PaperDetail;
}) {
  const router = useRouter();
  const pushToast = useToastStore((state) => state.push);
  const [paper, setPaper] = useState(initialPaper);
  const [viewMode, setViewMode] = useState<ViewMode>("compare");
  const [selectedSectionId, setSelectedSectionId] = useState(
    initialPaper.sections[0]?.id,
  );
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedComment, setSelectedComment] = useState<ReviewCommentItem | null>(
    null,
  );
  const [showOutline, setShowOutline] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [editedText, setEditedText] = useState(initialPaper.revisedText);
  const [isSaving, startSaving] = useTransition();
  const [isMutatingComment, startMutatingComment] = useTransition();
  const [showTeacherDialog, setShowTeacherDialog] = useState(false);
  const [teacherComment, setTeacherComment] = useState({
    originalText: "",
    revisedText: "",
    category: "argument",
    severity: "major",
    explanation: "",
    reason: "",
  });

  const filteredComments = useMemo(() => {
    return paper.comments.filter((comment) => {
      if (selectedSectionId && comment.sectionId !== selectedSectionId) {
        return false;
      }
      if (severityFilter !== "all" && comment.severity !== severityFilter) {
        return false;
      }
      if (categoryFilter !== "all" && comment.category !== categoryFilter) {
        return false;
      }
      return true;
    });
  }, [categoryFilter, paper.comments, selectedSectionId, severityFilter]);

  const handledCount = paper.comments.filter((comment) =>
    ["accepted", "rejected", "edited"].includes(comment.status),
  ).length;
  const progress = Math.round((handledCount / Math.max(1, paper.comments.length)) * 100);

  const displayedSection = useMemo(
    () =>
      paper.sections.find((section) => section.id === selectedSectionId) ??
      paper.sections[0],
    [paper.sections, selectedSectionId],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (editedText !== paper.revisedText) {
        startSaving(async () => {
          const response = await fetch(`/api/papers/${paper.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              revisedText: editedText,
            }),
          });

          const payload = (await response.json()) as {
            success: boolean;
            data?: PaperDetail;
          };

          if (payload.success && payload.data) {
            setPaper(payload.data);
          }
        });
      }
    }, 900);

    return () => window.clearTimeout(timer);
  }, [editedText, paper.id, paper.revisedText]);

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (editedText !== paper.revisedText) {
        event.preventDefault();
      }
    };

    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [editedText, paper.revisedText]);

  const renderedSections = useMemo(() => {
    return paper.sections.map((section) => {
      const comments = paper.comments.filter(
        (comment) => comment.sectionId === section.id,
      );
      return {
        section,
        content:
          viewMode === "original"
            ? section.content
            : viewMode === "revised"
              ? extractRevisedSection(section.content, paper.originalText, editedText)
              : section.content,
        comments,
      };
    });
  }, [editedText, paper.comments, paper.originalText, paper.sections, viewMode]);

  function locateComment(comment: ReviewCommentItem) {
    setSelectedSectionId(comment.sectionId);
    setSelectedComment(comment);
  }

  async function updateComment(
    comment: ReviewCommentItem,
    updates: Partial<ReviewCommentItem>,
  ) {
    startMutatingComment(async () => {
      const response = await fetch(`/api/comments/${comment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      const payload = (await response.json()) as {
        success: boolean;
        data?: ReviewCommentItem;
        error?: { message: string };
      };

      if (!payload.success || !payload.data) {
        pushToast({
          title: "Comment update failed",
          description: payload.error?.message ?? "Please try again.",
          variant: "error",
        });
        return;
      }

      setPaper((current) => ({
        ...current,
        comments: current.comments.map((item) =>
          item.id === payload.data?.id ? payload.data : item,
        ),
      }));

      if (updates.revisedText && updates.status === "accepted") {
        setEditedText((currentText) =>
          applyTextChange(currentText, comment, updates.revisedText ?? ""),
        );
      }

      pushToast({
        title: "Comment updated",
        description: "The teacher review state has been saved.",
        variant: "success",
      });
    });
  }

  async function acceptAllMinor() {
    startSaving(async () => {
      const response = await fetch(`/api/papers/${paper.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "accept_minor_language_edits" }),
      });

      const payload = (await response.json()) as {
        success: boolean;
        data?: PaperDetail;
      };

      if (payload.success && payload.data) {
        setPaper(payload.data);
        setEditedText(payload.data.revisedText);
        pushToast({
          title: "Minor language edits applied",
          description: "General language corrections were accepted in bulk.",
          variant: "success",
        });
      }
    });
  }

  async function saveCurrentText() {
    startSaving(async () => {
      const response = await fetch(`/api/papers/${paper.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          revisedText: editedText,
        }),
      });
      const payload = (await response.json()) as {
        success: boolean;
        data?: PaperDetail;
      };
      if (payload.success && payload.data) {
        setPaper(payload.data);
        pushToast({
          title: "Draft saved",
          description: "Teacher edits to the paper text were saved.",
          variant: "success",
        });
      }
    });
  }

  async function addTeacherComment() {
    if (!displayedSection) {
      return;
    }

    startMutatingComment(async () => {
      const response = await fetch(`/api/papers/${paper.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectionId: displayedSection.id,
          paragraphId: `${displayedSection.id}-teacher`,
          originalText: teacherComment.originalText,
          revisedText: teacherComment.revisedText || undefined,
          category: teacherComment.category,
          severity: teacherComment.severity,
          explanation: teacherComment.explanation,
          reason: teacherComment.reason,
          issueType: "teacher_note",
          startIndex: 0,
          endIndex: 0,
        }),
      });

      const payload = (await response.json()) as {
        success: boolean;
        data?: ReviewCommentItem;
      };

      if (payload.success && payload.data) {
        setPaper((current) => ({
          ...current,
          comments: [...current.comments, payload.data!],
        }));
        setTeacherComment({
          originalText: "",
          revisedText: "",
          category: "argument",
          severity: "major",
          explanation: "",
          reason: "",
        });
        setShowTeacherDialog(false);
        pushToast({
          title: "Teacher comment added",
          description: "The manual annotation is now part of the review record.",
          variant: "success",
        });
      }
    });
  }

  const leftSidebar = (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="space-y-3">
          <div>
            <div className="text-sm font-semibold text-[var(--color-text)]">
              Document outline
            </div>
            <div className="text-xs leading-5 text-[var(--color-text-muted)]">
              Navigate by section and filter issues by type or severity.
            </div>
          </div>
          <div className="grid gap-3">
            <Select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="all">All issue types</option>
              <option value="grammar">Grammar</option>
              <option value="spelling">Spelling</option>
              <option value="academic_style">Academic style</option>
              <option value="clarity">Clarity</option>
              <option value="logic">Logic</option>
              <option value="structure">Structure</option>
              <option value="argument">Argument</option>
              <option value="citation">Citation</option>
            </Select>
            <Select
              value={severityFilter}
              onChange={(event) => setSeverityFilter(event.target.value)}
            >
              <option value="all">All severities</option>
              <option value="critical">Serious issues</option>
              <option value="major">Important issues</option>
              <option value="minor">General issues</option>
              <option value="suggestion">Suggestions</option>
            </Select>
          </div>
        </div>
      </Card>
      <DocumentOutline
        sections={paper.sections}
        comments={paper.comments}
        selectedSectionId={selectedSectionId}
        onSelectSection={setSelectedSectionId}
      />
    </div>
  );

  const rightSidebar = (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[var(--color-text)]">
                Review status
              </div>
              <div className="text-xs text-[var(--color-text-muted)]">
                {handledCount} handled / {paper.comments.length} total
              </div>
            </div>
            <Badge>{progress}% complete</Badge>
          </div>
          <Progress value={progress} />
          <div className="grid grid-cols-3 gap-3 text-center text-xs">
            <div className="rounded-2xl bg-[var(--color-surface-alt)] px-3 py-2">
              <div className="font-semibold text-[var(--color-text)]">
                {filteredComments.length}
              </div>
              <div className="text-[var(--color-text-muted)]">Current</div>
            </div>
            <div className="rounded-2xl bg-[var(--color-surface-alt)] px-3 py-2">
              <div className="font-semibold text-[var(--color-text)]">
                {paper.comments.filter((item) => item.status === "accepted").length}
              </div>
              <div className="text-[var(--color-text-muted)]">Accepted</div>
            </div>
            <div className="rounded-2xl bg-[var(--color-surface-alt)] px-3 py-2">
              <div className="font-semibold text-[var(--color-text)]">
                {paper.comments.filter((item) => item.status === "pending").length}
              </div>
              <div className="text-[var(--color-text-muted)]">Pending</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              className="h-9 px-3 text-xs"
              onClick={acceptAllMinor}
              loading={isSaving}
            >
              Accept all general language edits
            </Button>
            <Button
              variant="outline"
              className="h-9 px-3 text-xs"
              onClick={() => setShowTeacherDialog(true)}
              iconLeft={<FilePlus2 className="h-3.5 w-3.5" />}
            >
              Add teacher comment
            </Button>
          </div>
        </div>
      </Card>

      <div className="space-y-3">
        {filteredComments.map((comment) => (
          <CommentCard
            key={comment.id}
            comment={comment}
            onAccept={(item) =>
              updateComment(item, {
                status: "accepted",
                revisedText: item.revisedText ?? item.originalText,
              })
            }
            onReject={(item) => updateComment(item, { status: "rejected" })}
            onEdit={(item) => setSelectedComment(item)}
            onLocate={locateComment}
          />
        ))}
      </div>
    </div>
  );

  return (
    <>
      <div className="mx-auto flex w-full max-w-[1500px] items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:hidden">
        <Button
          variant="outline"
          className="flex-1"
          iconLeft={<LayoutList className="h-4 w-4" />}
          onClick={() => setShowOutline(true)}
        >
          Structure
        </Button>
        <Button
          variant="outline"
          className="flex-1"
          iconLeft={<MessageSquareMore className="h-4 w-4" />}
          onClick={() => setShowComments(true)}
        >
          Comments
        </Button>
        <Button
          variant="outline"
          className="flex-1"
          iconLeft={<FileOutput className="h-4 w-4" />}
          onClick={() => router.push(`/review/${paper.id}/report`)}
        >
          Report
        </Button>
      </div>

      <div className="mx-auto grid w-full max-w-[1500px] gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)_360px] lg:px-8">
        <aside className="hidden lg:block">{leftSidebar}</aside>

        <section className="space-y-4">
          <Card className="p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{paper.paperType}</Badge>
                  <Badge>{paper.status}</Badge>
                  <Badge>{paper.wordCount} words</Badge>
                </div>
                <div>
                  <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text)]">
                    {paper.title}
                  </h1>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                    {paper.studentName} · {paper.studentNumber} · {paper.courseName}
                  </p>
                </div>
                <p className="max-w-3xl text-sm leading-7 text-[var(--color-text-muted)]">
                  {paper.summary}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Tabs
                  value={viewMode}
                  onChange={(value) => setViewMode(value as ViewMode)}
                  items={[
                    { value: "original", label: "Original" },
                    { value: "revised", label: "Revised" },
                    { value: "compare", label: "Compare" },
                  ]}
                />
                <Button
                  variant="outline"
                  iconLeft={<Save className="h-4 w-4" />}
                  onClick={saveCurrentText}
                  loading={isSaving}
                >
                  Save
                </Button>
                <Link href={`/review/${paper.id}/report`}>
                  <Button iconRight={<ArrowRight className="h-4 w-4" />}>
                    Open report
                  </Button>
                </Link>
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-[var(--color-border)] bg-[var(--color-surface-alt)] px-5 py-4">
              <div className="text-sm font-semibold text-[var(--color-text)]">
                Teacher editable draft
              </div>
              <div className="text-xs leading-5 text-[var(--color-text-muted)]">
                Highlights show AI-flagged issues: red for serious, orange for important, blue for general, green for suggestions.
              </div>
            </div>
            <div className="space-y-8 px-5 py-6">
              {renderedSections.map(({ section, content, comments }) => {
                const active = section.id === displayedSection?.id;
                return (
                  <article
                    key={section.id}
                    className={cn(
                      "rounded-3xl border px-5 py-5 transition-colors",
                      active
                        ? "border-[var(--color-accent)] bg-white"
                        : "border-transparent bg-[var(--color-surface-alt)]",
                    )}
                    onClick={() => setSelectedSectionId(section.id)}
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-semibold text-[var(--color-text)]">
                          {section.title}
                        </h2>
                        <div className="text-xs uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                          {section.type}
                        </div>
                      </div>
                      <Badge>{comments.length} issues</Badge>
                    </div>

                    {viewMode === "compare" ? (
                      <div className="grid gap-4 xl:grid-cols-2">
                        <PaperTextBlock
                          title="Original"
                          text={section.content}
                          comments={comments}
                          onLocate={setSelectedComment}
                        />
                        <PaperTextBlock
                          title="Teacher revised draft"
                          text={extractRevisedSection(
                            section.content,
                            paper.originalText,
                            editedText,
                          )}
                          comments={comments}
                          onLocate={setSelectedComment}
                        />
                      </div>
                    ) : (
                      <PaperTextBlock
                        title={viewMode === "original" ? "Original" : "Revised"}
                        text={content}
                        comments={comments}
                        onLocate={setSelectedComment}
                      />
                    )}

                    <Textarea
                      value={extractRevisedSection(
                        section.content,
                        paper.originalText,
                        editedText,
                      )}
                      onChange={(event) =>
                        setEditedText((currentText) =>
                          replaceSectionText(
                            currentText,
                            paper.originalText,
                            section.content,
                            event.target.value,
                          ),
                        )
                      }
                      className="mt-4 min-h-[180px] font-[var(--font-serif)] text-base leading-8"
                    />
                  </article>
                );
              })}
            </div>
          </Card>
        </section>

        <aside className="hidden lg:block">{rightSidebar}</aside>
      </div>

      <Drawer
        open={showOutline}
        onClose={() => setShowOutline(false)}
        title="Document structure"
        side="left"
      >
        {leftSidebar}
      </Drawer>
      <Drawer
        open={showComments}
        onClose={() => setShowComments(false)}
        title="Comments"
        side="right"
      >
        {rightSidebar}
      </Drawer>

      <Dialog
        open={!!selectedComment}
        onClose={() => setSelectedComment(null)}
        title="Edit review comment"
      >
        {selectedComment ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[var(--color-surface-alt)] px-4 py-3 text-sm text-[var(--color-text-muted)]">
              {selectedComment.originalText}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Revised text</label>
              <Textarea
                value={selectedComment.revisedText ?? ""}
                onChange={(event) =>
                  setSelectedComment({
                    ...selectedComment,
                    revisedText: event.target.value,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Explanation</label>
              <Textarea
                value={selectedComment.explanation}
                onChange={(event) =>
                  setSelectedComment({
                    ...selectedComment,
                    explanation: event.target.value,
                  })
                }
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Severity</label>
                <Select
                  value={selectedComment.severity}
                  onChange={(event) =>
                    setSelectedComment({
                      ...selectedComment,
                      severity: event.target.value as ReviewCommentItem["severity"],
                    })
                  }
                >
                  <option value="critical">Serious issue</option>
                  <option value="major">Important issue</option>
                  <option value="minor">General issue</option>
                  <option value="suggestion">Suggestion</option>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <Select
                  value={selectedComment.status}
                  onChange={(event) =>
                    setSelectedComment({
                      ...selectedComment,
                      status: event.target.value as ReviewCommentItem["status"],
                    })
                  }
                >
                  <option value="pending">Pending</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                  <option value="edited">Edited</option>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                onClick={() => setSelectedComment(null)}
              >
                Cancel
              </Button>
              <Button
                loading={isMutatingComment}
                onClick={() => {
                  if (!selectedComment) return;
                  void updateComment(selectedComment, {
                    revisedText: selectedComment.revisedText,
                    explanation: selectedComment.explanation,
                    severity: selectedComment.severity,
                    status: selectedComment.status,
                  });
                  setSelectedComment(null);
                }}
              >
                Save comment
              </Button>
            </div>
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={showTeacherDialog}
        onClose={() => setShowTeacherDialog(false)}
        title="Add teacher comment"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Original text excerpt</label>
            <Textarea
              value={teacherComment.originalText}
              onChange={(event) =>
                setTeacherComment((current) => ({
                  ...current,
                  originalText: event.target.value,
                }))
              }
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Suggested revision</label>
            <Textarea
              value={teacherComment.revisedText}
              onChange={(event) =>
                setTeacherComment((current) => ({
                  ...current,
                  revisedText: event.target.value,
                }))
              }
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select
                value={teacherComment.category}
                onChange={(event) =>
                  setTeacherComment((current) => ({
                    ...current,
                    category: event.target.value,
                  }))
                }
              >
                <option value="argument">Argument</option>
                <option value="structure">Structure</option>
                <option value="logic">Logic</option>
                <option value="grammar">Grammar</option>
                <option value="academic_style">Academic style</option>
                <option value="citation">Citation</option>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Severity</label>
              <Select
                value={teacherComment.severity}
                onChange={(event) =>
                  setTeacherComment((current) => ({
                    ...current,
                    severity: event.target.value,
                  }))
                }
              >
                <option value="critical">Serious issue</option>
                <option value="major">Important issue</option>
                <option value="minor">General issue</option>
                <option value="suggestion">Suggestion</option>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Reason</label>
            <Input
              value={teacherComment.reason}
              onChange={(event) =>
                setTeacherComment((current) => ({
                  ...current,
                  reason: event.target.value,
                }))
              }
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Explanation</label>
            <Textarea
              value={teacherComment.explanation}
              onChange={(event) =>
                setTeacherComment((current) => ({
                  ...current,
                  explanation: event.target.value,
                }))
              }
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => setShowTeacherDialog(false)}
            >
              Cancel
            </Button>
            <Button loading={isMutatingComment} onClick={addTeacherComment}>
              Save teacher comment
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}

function PaperTextBlock({
  title,
  text,
  comments,
  onLocate,
}: {
  title: string;
  text: string;
  comments: ReviewCommentItem[];
  onLocate: (comment: ReviewCommentItem) => void;
}) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-4">
      <div className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
        {title}
      </div>
      <div className="space-y-3 font-[var(--font-serif)] text-base leading-8 text-[var(--color-text)]">
        {splitToParagraphs(text).map((paragraph, index) => {
          const paragraphComments = comments.filter((comment) =>
            paragraph.includes(comment.originalText),
          );

          return (
            <p key={`${title}-${index}`} className="space-y-2">
              {paragraphComments.length === 0 ? (
                paragraph
              ) : (
                <HighlightedParagraph
                  paragraph={paragraph}
                  comments={paragraphComments}
                  onLocate={onLocate}
                />
              )}
            </p>
          );
        })}
      </div>
    </div>
  );
}

function HighlightedParagraph({
  paragraph,
  comments,
  onLocate,
}: {
  paragraph: string;
  comments: ReviewCommentItem[];
  onLocate: (comment: ReviewCommentItem) => void;
}) {
  let remaining = paragraph;
  const chunks: Array<
    | { type: "plain"; text: string }
    | { type: "comment"; text: string; comment: ReviewCommentItem }
  > = [];

  comments.forEach((comment) => {
    const index = remaining.indexOf(comment.originalText);
    if (index === -1) {
      return;
    }

    if (index > 0) {
      chunks.push({
        type: "plain",
        text: remaining.slice(0, index),
      });
    }

    chunks.push({
      type: "comment",
      text: comment.originalText,
      comment,
    });

    remaining = remaining.slice(index + comment.originalText.length);
  });

  if (remaining) {
    chunks.push({ type: "plain", text: remaining });
  }

  return (
    <>
      {chunks.map((chunk, index) =>
        chunk.type === "plain" ? (
          <span key={index}>{chunk.text}</span>
        ) : (
          <button
            key={index}
            type="button"
            className={cn(
              "rounded-sm px-1 py-0.5 text-left transition-shadow hover:shadow-sm",
              severityClass(chunk.comment.severity),
            )}
            title={`${labelForSeverity(chunk.comment.severity)} · ${chunk.comment.category}`}
            onClick={() => onLocate(chunk.comment)}
          >
            {chunk.text}
          </button>
        ),
      )}
    </>
  );
}

function splitToParagraphs(text: string) {
  return text.split(/\n+/).filter(Boolean);
}

function extractRevisedSection(
  originalSectionText: string,
  fullOriginalText: string,
  fullRevisedText: string,
) {
  if (!originalSectionText) {
    return "";
  }

  const start = fullOriginalText.indexOf(originalSectionText);
  if (start === -1) {
    return originalSectionText;
  }

  const end = start + originalSectionText.length;
  return fullRevisedText.slice(start, end);
}

function replaceSectionText(
  fullRevisedText: string,
  fullOriginalText: string,
  sectionOriginalText: string,
  nextSectionText: string,
) {
  const start = fullOriginalText.indexOf(sectionOriginalText);
  if (start === -1) {
    return fullRevisedText;
  }

  const end = start + sectionOriginalText.length;
  return fullRevisedText.slice(0, start) + nextSectionText + fullRevisedText.slice(end);
}

function applyTextChange(
  currentText: string,
  comment: ReviewCommentItem,
  revisedText: string,
) {
  if (comment.endIndex <= comment.startIndex) {
    return currentText;
  }

  return (
    currentText.slice(0, comment.startIndex) +
    revisedText +
    currentText.slice(comment.endIndex)
  );
}

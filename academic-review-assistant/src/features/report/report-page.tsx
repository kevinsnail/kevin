"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  Download,
  FileJson2,
  FileText,
  Printer,
  Save,
  Sheet,
} from "lucide-react";
import { Radar, RadarChart, PolarAngleAxis, PolarGrid, ResponsiveContainer } from "recharts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScoreBar } from "@/components/ui/score-bar";
import { Textarea } from "@/components/ui/textarea";
import { labelForRecommendation } from "@/lib/utils";
import { useToastStore } from "@/store/toast-store";
import type { PaperDetail, ReviewReportDetail, ReviewScore } from "@/types/review";

export function ReportPage({ paper }: { paper: PaperDetail }) {
  const pushToast = useToastStore((state) => state.push);
  const [report, setReport] = useState<ReviewReportDetail | null>(paper.report);
  const [saving, startSaving] = useTransition();

  const chartData = useMemo(
    () =>
      (report?.scores ?? []).map((score) => ({
        dimension: score.dimension,
        AI: score.aiScore,
        Final: score.finalScore,
      })),
    [report?.scores],
  );

  if (!report) {
    return (
      <div className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-8">
        <Card className="p-10 text-center text-[var(--color-text-muted)]">
          No report is available yet.
        </Card>
      </div>
    );
  }

  const currentReport = report;

  function updateScore(index: number, teacherScore: number) {
    setReport((current) => {
      if (!current) return current;

      const scores = current.scores.map((score, currentIndex) =>
        currentIndex === index
          ? {
              ...score,
              teacherScore,
              finalScore: teacherScore,
            }
          : score,
      );

      return {
        ...current,
        scores,
        teacherTotalScore: calculateTotals(scores, "teacher"),
        finalTotalScore: calculateTotals(scores, "final"),
      };
    });
  }

  async function saveReport() {
    if (!report) return;
    startSaving(async () => {
      const response = await fetch(`/api/papers/${paper.id}/report`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scores: report.scores,
          overallComment: report.overallComment,
          majorIssues: report.majorIssues,
          minorIssues: report.minorIssues,
          revisionPriorities: report.revisionPriorities,
          recommendation: report.recommendation,
          teacherFinalComment: report.teacherFinalComment,
        }),
      });

      const payload = (await response.json()) as {
        success: boolean;
        data?: ReviewReportDetail;
      };

      if (payload.success && payload.data) {
        setReport(payload.data);
        pushToast({
          title: "Report saved",
          description: "Teacher scores and final comments were saved.",
          variant: "success",
        });
      }
    });
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify({ paper, report }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${paper.studentNumber}-${paper.title}-report.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportText() {
    const content = [
      `Title: ${paper.title}`,
      `Student: ${paper.studentName} (${paper.studentNumber})`,
      `Course: ${paper.courseName}`,
      `Recommendation: ${labelForRecommendation(currentReport.recommendation)}`,
      `AI total: ${currentReport.aiTotalScore}`,
      `Final total: ${currentReport.finalTotalScore}`,
      "",
      "Major issues:",
      ...currentReport.majorIssues.map((item) => `- ${item}`),
      "",
      "Minor issues:",
      ...currentReport.minorIssues.map((item) => `- ${item}`),
      "",
      "Overall comment:",
      currentReport.overallComment,
      "",
      "Teacher final comment:",
      currentReport.teacherFinalComment,
    ].join("\n");

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${paper.studentNumber}-${paper.title}-report.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <Card className="p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge>{paper.paperType}</Badge>
              <Badge className="border-transparent bg-[color-mix(in_srgb,var(--color-accent)_10%,white)] text-[var(--color-accent)]">
                Simulated academic review
              </Badge>
            </div>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-[var(--color-text)]">
                Scoring and overall review
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--color-text-muted)]">
                AI initial scores, teacher adjustments, and final scoring are displayed separately. The simulated academic review label does not indicate a real journal review outcome.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button variant="outline" iconLeft={<Printer className="h-4 w-4" />} onClick={() => window.print()}>
              Print / PDF
            </Button>
            <Button variant="outline" iconLeft={<FileJson2 className="h-4 w-4" />} onClick={exportJson}>
              Export JSON
            </Button>
            <Button variant="outline" iconLeft={<FileText className="h-4 w-4" />} onClick={exportText}>
              Export text
            </Button>
            <Button variant="outline" iconLeft={<Sheet className="h-4 w-4" />} disabled>
              Export Word (In development)
            </Button>
            <Button iconLeft={<Save className="h-4 w-4" />} loading={saving} onClick={saveReport}>
              Save report
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="p-6">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div className="grid gap-4 md:grid-cols-3">
              <ScoreSummaryCard label="AI total" value={report.aiTotalScore} />
              <ScoreSummaryCard
                label="Teacher adjusted"
                value={report.teacherTotalScore ?? report.finalTotalScore}
              />
              <ScoreSummaryCard label="Final total" value={report.finalTotalScore} />
              <Card className="md:col-span-3 p-4">
                <div className="text-sm font-semibold text-[var(--color-text)]">
                  Recommendation
                </div>
                <div className="mt-3 text-xl font-semibold text-[var(--color-primary)]">
                  {labelForRecommendation(report.recommendation)}
                </div>
              </Card>
            </div>
            <Card className="p-4">
              <div className="mb-3 text-sm font-semibold text-[var(--color-text)]">
                Score overview
              </div>
              <div className="h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={chartData}>
                    <PolarGrid />
                    <PolarAngleAxis
                      dataKey="dimension"
                      tick={{ fill: "var(--color-text-muted)", fontSize: 11 }}
                    />
                    <Radar
                      name="AI"
                      dataKey="AI"
                      stroke="var(--color-accent)"
                      fill="var(--color-accent)"
                      fillOpacity={0.12}
                    />
                    <Radar
                      name="Final"
                      dataKey="Final"
                      stroke="var(--color-primary)"
                      fill="var(--color-primary)"
                      fillOpacity={0.16}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </Card>

        <Card className="p-6">
          <div className="space-y-3">
            <div className="text-sm font-semibold text-[var(--color-text)]">
              Quick actions
            </div>
            <Link href={`/review/${paper.id}`}>
              <Button variant="outline" className="w-full justify-between" iconRight={<Download className="h-4 w-4" />}>
                Return to review workspace
              </Button>
            </Link>
            <Link href="/settings/rubric">
              <Button variant="outline" className="w-full justify-between">
                Adjust rubric settings
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <Card className="p-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-[var(--color-text)]">
                Dimension scoring
              </h2>
              <Badge>{report.scores.length} dimensions</Badge>
            </div>
            <div className="space-y-5">
              {report.scores.map((score, index) => (
                <Card key={score.dimension} className="p-4">
                  <div className="space-y-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div>
                        <div className="text-base font-semibold text-[var(--color-text)]">
                          {score.dimension}
                        </div>
                        <p className="mt-1 text-sm leading-6 text-[var(--color-text-muted)]">
                          {score.explanation}
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center text-xs">
                        <MetricBadge label="AI" value={score.aiScore} />
                        <MetricBadge
                          label="Teacher"
                          value={score.teacherScore ?? score.finalScore}
                        />
                        <MetricBadge label="Final" value={score.finalScore} />
                      </div>
                    </div>
                    <ScoreBar
                      label={score.dimension}
                      value={score.finalScore}
                      benchmark={score.teacherScore}
                    />
                    <div className="grid gap-3 md:grid-cols-3">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                          Teacher score
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={score.teacherScore ?? score.finalScore}
                          onChange={(event) =>
                            updateScore(
                              index,
                              Math.max(0, Math.min(100, Number(event.target.value))),
                            )
                          }
                          className="h-11 w-full rounded-xl border border-[var(--color-border)] px-3 text-sm"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                          Weight
                        </label>
                        <div className="flex h-11 items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] px-3 text-sm text-[var(--color-text-muted)]">
                          {score.weight}%
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <SectionList
              title="Major issues"
              items={report.majorIssues}
              onChange={(items) =>
                setReport((current) => (current ? { ...current, majorIssues: items } : current))
              }
            />
          </Card>
          <Card className="p-6">
            <SectionList
              title="Minor issues"
              items={report.minorIssues}
              onChange={(items) =>
                setReport((current) => (current ? { ...current, minorIssues: items } : current))
              }
            />
          </Card>
          <Card className="p-6">
            <SectionList
              title="Revision priorities"
              items={report.revisionPriorities}
              onChange={(items) =>
                setReport((current) =>
                  current ? { ...current, revisionPriorities: items } : current,
                )
              }
            />
          </Card>
          <Card className="p-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-[var(--color-text)]">
                  Overall evaluation
                </h3>
                <p className="text-sm text-[var(--color-text-muted)]">
                  Keep AI and teacher final comments distinct.
                </p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">AI overall comment</label>
                <Textarea
                  value={report.overallComment}
                  onChange={(event) =>
                    setReport((current) =>
                      current ? { ...current, overallComment: event.target.value } : current,
                    )
                  }
                  className="min-h-[180px]"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Teacher final comment</label>
                <Textarea
                  value={report.teacherFinalComment}
                  onChange={(event) =>
                    setReport((current) =>
                      current
                        ? { ...current, teacherFinalComment: event.target.value }
                        : current,
                    )
                  }
                  className="min-h-[180px]"
                />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricBadge({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-[var(--color-surface-alt)] px-3 py-2">
      <div className="font-semibold text-[var(--color-text)]">{value}</div>
      <div className="text-[var(--color-text-muted)]">{label}</div>
    </div>
  );
}

function ScoreSummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="p-4">
      <div className="text-sm font-medium text-[var(--color-text-muted)]">
        {label}
      </div>
      <div className="mt-2 text-3xl font-semibold tracking-tight text-[var(--color-primary)]">
        {value.toFixed(1)}
      </div>
    </Card>
  );
}

function SectionList({
  title,
  items,
  onChange,
}: {
  title: string;
  items: string[];
  onChange: (items: string[]) => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-[var(--color-text)]">{title}</h3>
      </div>
      <div className="space-y-3">
        {items.map((item, index) => (
          <Textarea
            key={`${title}-${index}`}
            value={item}
            onChange={(event) =>
              onChange(
                items.map((currentItem, currentIndex) =>
                  currentIndex === index ? event.target.value : currentItem,
                ),
              )
            }
            className="min-h-[92px]"
          />
        ))}
      </div>
    </div>
  );
}

function calculateTotals(scores: ReviewScore[], mode: "teacher" | "final") {
  return Number(
    scores
      .reduce((sum, score) => {
        const nextValue =
          mode === "teacher"
            ? score.teacherScore ?? score.finalScore
            : score.finalScore;
        return sum + (nextValue * score.weight) / 100;
      }, 0)
      .toFixed(1),
  );
}

"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Clock3,
  FileText,
  Lock,
  ScanSearch,
  Sparkles,
  WandSparkles,
} from "lucide-react";

import { UploadZone } from "@/components/review/upload-zone";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/utils";
import { useToastStore } from "@/store/toast-store";
import type { PaperListItem, ReviewMode, SectionItem } from "@/types/review";
import { createPaperSchema } from "@/validations/paper";
import type { z } from "zod";

type HomeFormValues = z.input<typeof createPaperSchema>;

const defaultValues: HomeFormValues = {
  title: "",
  studentName: "",
  studentNumber: "",
  courseName: "",
  assignmentName: "",
  paperType: "English course paper",
  mode: "all",
  originalText: "",
  abstract: "",
  keywords: "",
};

export function HomePage({
  recentPapers,
}: {
  recentPapers: PaperListItem[];
}) {
  const router = useRouter();
  const pushToast = useToastStore((state) => state.push);
  const [uploadState, setUploadState] = useState<{
    name: string;
    size: number;
    status: string;
  } | null>(null);
  const [parsedSections, setParsedSections] = useState<SectionItem[]>([]);
  const [parsing, startParsing] = useTransition();
  const [creating, startCreating] = useTransition();

  const form = useForm<HomeFormValues>({
    resolver: zodResolver(createPaperSchema),
    defaultValues,
  });
  const selectedMode = useWatch({
    control: form.control,
    name: "mode",
  });

  const modes = useMemo(
    () => [
      {
        value: "all",
        label: "Full review workflow",
        description:
          "Runs language review, content and structure review, and simulated academic review together.",
      },
      {
        value: "language",
        label: "Mode A: Language review",
        description:
          "Focuses on grammar, spelling, readability, collocation, and academic phrasing.",
      },
      {
        value: "structure",
        label: "Mode B: Content and structure",
        description:
          "Checks topic alignment, paragraph logic, support, transitions, and conclusion consistency.",
      },
      {
        value: "simulation",
        label: "Mode C: Simulated academic review",
        description:
          "Produces reviewer-style scoring, issue prioritization, and a recommendation label.",
      },
    ],
    [],
  );

  async function parsePayload(payload: {
    rawText?: string;
    fileName?: string;
    fileBase64?: string;
  }) {
    const response = await fetch("/api/papers/temp/parse", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = (await response.json()) as {
      success: boolean;
      data?: {
        title: string;
        abstract: string;
        keywords: string;
        originalText: string;
        sections: SectionItem[];
      };
      error?: { message: string };
    };

    if (!result.success || !result.data) {
      throw new Error(result.error?.message ?? "Unable to parse the paper.");
    }

    form.setValue("title", result.data.title, { shouldValidate: true });
    form.setValue("abstract", result.data.abstract);
    form.setValue("keywords", result.data.keywords);
    form.setValue("originalText", result.data.originalText, {
      shouldValidate: true,
    });
    setParsedSections(result.data.sections);
  }

  async function handleFileSelected(file: File) {
    startParsing(async () => {
      try {
        setUploadState({
          name: file.name,
          size: file.size,
          status: "Parsing document",
        });

        const buffer = await file.arrayBuffer();
        const base64 = btoa(
          new Uint8Array(buffer).reduce(
            (acc, byte) => acc + String.fromCharCode(byte),
            "",
          ),
        );

        await parsePayload({
          fileName: file.name,
          fileBase64: base64,
        });

        setUploadState({
          name: file.name,
          size: file.size,
          status: "Structure recognized",
        });
        pushToast({
          title: "Document parsed",
          description:
            "Title, abstract, keywords, and sections were extracted successfully.",
          variant: "success",
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to parse the paper.";
        setUploadState({
          name: file.name,
          size: file.size,
          status: "Parsing failed, please paste text or adjust manually",
        });
        pushToast({
          title: "Parsing failed",
          description: message,
          variant: "error",
        });
      }
    });
  }

  function handleTextBlur() {
    const rawText = form.getValues("originalText");
    if (!rawText || rawText.trim().length < 100) {
      return;
    }

    startParsing(async () => {
      try {
        await parsePayload({ rawText });
        pushToast({
          title: "Text parsed",
          description:
            "The system generated a draft structure. You can adjust section types below.",
          variant: "success",
        });
      } catch (error) {
        pushToast({
          title: "Unable to parse structure",
          description:
            error instanceof Error
              ? error.message
              : "Please review the text and section settings manually.",
          variant: "error",
        });
      }
    });
  }

  function updateSection(
    index: number,
    next: Partial<Pick<SectionItem, "type" | "title" | "content">>,
  ) {
    setParsedSections((current) =>
      current.map((section, currentIndex) =>
        currentIndex === index ? { ...section, ...next } : section,
      ),
    );
  }

  const onSubmit: SubmitHandler<HomeFormValues> = async (values) => {
    startCreating(async () => {
      try {
        const createResponse = await fetch("/api/papers", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...values,
            sections: parsedSections.length > 0 ? parsedSections : undefined,
          }),
        });

        const createPayload = (await createResponse.json()) as {
          success: boolean;
          data?: { id: string };
          error?: { message: string };
        };

        if (!createPayload.success || !createPayload.data) {
          throw new Error(
            createPayload.error?.message ?? "Failed to create paper.",
          );
        }

        const stages = [
          "Parsing document",
          "Checking language",
          "Analyzing structure",
          "Generating scoring report",
        ];

        for (const stage of stages) {
          pushToast({
            title: "AI analysis in progress",
            description: stage,
          });
        }

        const reviewResponse = await fetch(
          `/api/papers/${createPayload.data.id}/review`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ mode: values.mode }),
          },
        );

        const reviewPayload = (await reviewResponse.json()) as {
          success: boolean;
          error?: { message: string };
        };

        if (!reviewPayload.success) {
          throw new Error(
            reviewPayload.error?.message ?? "Failed to run the review.",
          );
        }

        pushToast({
          title: "Review ready",
          description:
            "The paper has been analyzed. Opening the review workspace now.",
          variant: "success",
        });
        router.push(`/review/${createPayload.data.id}`);
      } catch (error) {
        pushToast({
          title: "Unable to start review",
          description:
            error instanceof Error
              ? error.message
              : "Please review the form and try again.",
          variant: "error",
        });
      }
    });
  };

  return (
    <div className="mx-auto grid w-full max-w-[1500px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1.3fr)_380px] lg:px-8 lg:py-8">
      <div className="space-y-6">
        <Card className="overflow-hidden">
          <div className="grid gap-8 px-6 py-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:px-8">
            <div className="space-y-5">
              <Badge className="border-transparent bg-[color-mix(in_srgb,var(--color-primary)_12%,white)] text-[var(--color-primary)]">
                Teacher-facing academic writing review
              </Badge>
              <div className="space-y-4">
                <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-[var(--color-text)]">
                  Review student English papers with AI first-pass analysis and teacher-controlled revision.
                </h1>
                <p className="max-w-2xl text-base leading-8 text-[var(--color-text-muted)]">
                  Upload a `.docx` file or paste an English essay. The platform extracts structure, surfaces language issues, checks logic, and generates a simulated academic review report for instructor verification.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <Card className="p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
                    <Sparkles className="h-4 w-4 text-[var(--color-accent)]" />
                    AI first-pass review
                  </div>
                  <p className="mt-2 text-xs leading-6 text-[var(--color-text-muted)]">
                    Grammar, structure, and simulated academic review in one workflow.
                  </p>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
                    <WandSparkles className="h-4 w-4 text-[var(--color-accent)]" />
                    Teacher override
                  </div>
                  <p className="mt-2 text-xs leading-6 text-[var(--color-text-muted)]">
                    Accept, reject, edit, or add comments. Teacher decisions always take priority.
                  </p>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
                    <ScanSearch className="h-4 w-4 text-[var(--color-accent)]" />
                    Exportable reports
                  </div>
                  <p className="mt-2 text-xs leading-6 text-[var(--color-text-muted)]">
                    Save structured JSON, plain text summaries, and print-friendly review reports.
                  </p>
                </Card>
              </div>
            </div>
            <UploadZone
              onFileSelected={handleFileSelected}
              fileMeta={uploadState}
              loading={parsing}
            />
          </div>
        </Card>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-6"
        >
          <Card className="p-6">
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              <div className="space-y-2">
                <label className="text-sm font-medium">Student name</label>
                <Input {...form.register("studentName")} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Student number</label>
                <Input {...form.register("studentNumber")} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Course name</label>
                <Input {...form.register("courseName")} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Assignment name</label>
                <Input {...form.register("assignmentName")} />
              </div>
              <div className="space-y-2">
                  <label className="text-sm font-medium">Paper type</label>
                <Select {...form.register("paperType")}>
                  <option>English course paper</option>
                  <option>Undergraduate thesis</option>
                  <option>Master&apos;s course paper</option>
                  <option>Research report</option>
                  <option>Custom</option>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Detected title</label>
                <Input {...form.register("title")} />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-[var(--color-text)]">
                  Paper content
                </h2>
                <p className="text-sm text-[var(--color-text-muted)]">
                  Paste the full English paper if you do not upload a file. The parser will try to identify sections on blur.
                </p>
              </div>
              <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Paper body</label>
                  <Textarea
                    {...form.register("originalText")}
                    onBlur={handleTextBlur}
                    className="min-h-[360px] font-[var(--font-serif)] text-base leading-8"
                    placeholder="Paste the title, abstract, keywords, main body, and references here."
                  />
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Abstract</label>
                    <Textarea
                      {...form.register("abstract")}
                      className="min-h-[120px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Keywords</label>
                    <Input {...form.register("keywords")} />
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-[var(--color-text)]">
                  Review mode
                </h2>
                <p className="text-sm text-[var(--color-text-muted)]">
                  Choose one mode or run the complete workflow for a full teacher demo.
                </p>
              </div>
              <RadioGroup
                value={selectedMode ?? "all"}
                onChange={(value) =>
                  form.setValue("mode", value as ReviewMode, {
                    shouldValidate: true,
                  })
                }
                options={modes}
                className="lg:grid-cols-2"
              />
            </div>
          </Card>

          <Card className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-[var(--color-text)]">
                    Detected structure
                  </h2>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    If the parser misidentifies a section, adjust the section type manually before starting the review.
                  </p>
                </div>
                {parsing ? (
                  <Badge>Updating structure...</Badge>
                ) : (
                  <Badge>{parsedSections.length} sections</Badge>
                )}
              </div>
              <div className="space-y-3">
                {parsedSections.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[var(--color-border)] px-4 py-8 text-sm text-[var(--color-text-muted)]">
                    No structure detected yet. Upload a file or paste text and click outside the editor to parse the paper.
                  </div>
                ) : (
                  parsedSections.map((section, index) => (
                    <div
                      key={section.id}
                      className="grid gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] px-4 py-4 lg:grid-cols-[180px_minmax(0,1fr)]"
                    >
                      <div className="space-y-2">
                        <Select
                          value={section.type}
                          onChange={(event) =>
                            updateSection(index, {
                              type: event.target.value as SectionItem["type"],
                            })
                          }
                        >
                          <option value="title">Title</option>
                          <option value="abstract">Abstract</option>
                          <option value="keywords">Keywords</option>
                          <option value="introduction">Introduction</option>
                          <option value="body">Body</option>
                          <option value="conclusion">Conclusion</option>
                          <option value="references">References</option>
                          <option value="custom">Custom</option>
                        </Select>
                        <Input
                          value={section.title}
                          onChange={(event) =>
                            updateSection(index, { title: event.target.value })
                          }
                        />
                      </div>
                      <Textarea
                        value={section.content}
                        onChange={(event) =>
                          updateSection(index, { content: event.target.value })
                        }
                        className="min-h-[120px]"
                      />
                    </div>
                  ))
                )}
              </div>
            </div>
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3 text-sm text-[var(--color-text-muted)]">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" />
              <div className="max-w-2xl leading-6">
                Student papers are stored locally in SQLite for this demo. Simulated academic review results are clearly labeled and do not represent a real journal decision.
              </div>
            </div>
            <Button type="submit" loading={creating} className="min-w-[180px]">
              Start review
            </Button>
          </div>
        </form>
      </div>

      <div className="space-y-6">
        <Card className="p-6">
          <div className="flex items-center gap-2">
            <Clock3 className="h-4 w-4 text-[var(--color-accent)]" />
            <h2 className="text-lg font-semibold">Recent reviews</h2>
          </div>
          <div className="mt-4 space-y-3">
            {recentPapers.map((paper) => (
              <button
                key={paper.id}
                type="button"
                onClick={() => router.push(`/review/${paper.id}`)}
                className="w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] px-4 py-4 text-left transition-colors hover:border-[var(--color-accent)] hover:bg-white"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-[var(--color-text)]">
                      {paper.title}
                    </div>
                    <div className="text-xs text-[var(--color-text-muted)]">
                      {paper.studentName} / {paper.courseName}
                    </div>
                  </div>
                  <Badge>{paper.status}</Badge>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 text-xs text-[var(--color-text-muted)]">
                  <span>{paper.wordCount} words</span>
                  <span>{formatDate(paper.updatedAt)}</span>
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[var(--color-accent)]" />
            <h2 className="text-lg font-semibold">Demo account</h2>
          </div>
          <div className="mt-4 space-y-3 text-sm leading-6 text-[var(--color-text-muted)]">
            <p>
              Default teacher account: <span className="font-medium text-[var(--color-text)]">teacher@academic-review.local</span>
            </p>
            <p>No password flow is required in this first release.</p>
            <p>
              A seeded student paper is preloaded so the recent review list never starts empty.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

import type { Prisma } from "@prisma/client";

import { parsePaperText } from "@/lib/paper-parser";
import { prisma } from "@/lib/prisma";
import { serializePaperDetail } from "@/lib/serializers";
import { countWords } from "@/lib/utils";
import { generateReviewResult } from "@/services/ai/reviewer";
import type { ReviewMode } from "@/types/review";

function buildSectionsForCreate(
  paperId: string,
  sections?: {
    type: string;
    title: string;
    content: string;
    order: number;
  }[],
) {
  return (sections ?? []).map((section) => ({
    paperId,
    type: section.type,
    title: section.title,
    content: section.content,
    order: section.order,
  }));
}

export async function createPaperWithSections(input: {
  title: string;
  studentName: string;
  studentNumber: string;
  courseName: string;
  assignmentName: string;
  paperType: string;
  mode: ReviewMode;
  originalText: string;
  abstract: string;
  keywords: string;
  revisedText?: string;
  sections?: {
    type: string;
    title: string;
    content: string;
    order: number;
  }[];
}) {
  const derived =
    input.sections && input.sections.length > 0
      ? {
          title: input.title,
          abstract: input.abstract,
          keywords: input.keywords,
          originalText: input.originalText,
          wordCount: countWords(input.originalText),
          sections: input.sections.map((section, index) => ({
            ...section,
            order: section.order ?? index,
          })),
        }
      : parsePaperText(input.originalText);

  const paper = await prisma.paper.create({
    data: {
      title: input.title || derived.title,
      studentName: input.studentName,
      studentNumber: input.studentNumber,
      courseName: input.courseName,
      assignmentName: input.assignmentName,
      paperType: input.paperType,
      abstract: input.abstract || derived.abstract,
      keywords: input.keywords || derived.keywords,
      originalText: derived.originalText,
      revisedText: input.revisedText ?? derived.originalText,
      wordCount: derived.wordCount,
      status: "draft",
      summary: "Awaiting AI review.",
      mode: input.mode,
      metadataJson: JSON.stringify({
        source: "manual",
        parseStatus: "parsed",
      }),
      sections: {
        create: buildSectionsForCreate("pending", derived.sections).map(
          ({ paperId, ...section }) => {
            void paperId;
            return section;
          },
        ),
      },
    },
    include: {
      sections: true,
      comments: true,
      report: true,
    },
  });

  return serializePaperDetail(paper);
}

export async function rerunPaperReview(paperId: string, mode: ReviewMode) {
  const paper = await prisma.paper.findUnique({
    where: { id: paperId },
    include: {
      comments: true,
      report: true,
    },
  });

  if (!paper) {
    throw new Error("Paper not found.");
  }

  const result = await generateReviewResult(paper.id, paper.originalText, mode);

  await prisma.$transaction(async (tx) => {
    await tx.reviewComment.deleteMany({
      where: {
        paperId,
        source: "ai",
      },
    });

    await tx.reviewComment.createMany({
      data: result.comments.map((comment, index) => ({
        paperId,
        sectionId: comment.sectionId,
        paragraphId: comment.paragraphId,
        originalText: comment.originalText,
        revisedText: comment.revisedText ?? null,
        category: comment.category,
        severity: comment.severity,
        explanation: comment.explanation,
        reason: comment.reason,
        issueType: comment.issueType,
        status: comment.status,
        source: "ai",
        order: index,
        startIndex: comment.startIndex,
        endIndex: comment.endIndex,
      })),
    });

    await tx.reviewReport.upsert({
      where: { paperId },
      create: {
        paperId,
        scoresJson: JSON.stringify(result.scores),
        overallComment: result.overallComment,
        majorIssuesJson: JSON.stringify(result.majorIssues),
        minorIssuesJson: JSON.stringify(result.minorIssues),
        revisionPrioritiesJson: JSON.stringify(result.revisionPriorities),
        recommendation: result.recommendation,
        teacherFinalComment: "",
        aiTotalScore: result.scores.reduce(
          (sum, item) => sum + (item.aiScore * item.weight) / 100,
          0,
        ),
        finalTotalScore: result.scores.reduce(
          (sum, item) => sum + (item.finalScore * item.weight) / 100,
          0,
        ),
      },
      update: {
        scoresJson: JSON.stringify(result.scores),
        overallComment: result.overallComment,
        majorIssuesJson: JSON.stringify(result.majorIssues),
        minorIssuesJson: JSON.stringify(result.minorIssues),
        revisionPrioritiesJson: JSON.stringify(result.revisionPriorities),
        recommendation: result.recommendation,
        aiTotalScore: result.scores.reduce(
          (sum, item) => sum + (item.aiScore * item.weight) / 100,
          0,
        ),
        finalTotalScore: result.scores.reduce(
          (sum, item) => sum + (item.finalScore * item.weight) / 100,
          0,
        ),
      },
    });

    await tx.paper.update({
      where: { id: paperId },
      data: {
        status: "reviewed",
        mode,
        summary: result.summary,
      },
    });
  });

  const updated = await prisma.paper.findUnique({
    where: { id: paperId },
    include: {
      sections: true,
      comments: true,
      report: true,
    },
  });

  if (!updated) {
    throw new Error("Paper not found after review.");
  }

  return serializePaperDetail(updated);
}

export async function acceptMinorLanguageEdits(paperId: string) {
  const paper = await prisma.paper.findUnique({
    where: { id: paperId },
    include: {
      comments: {
        where: {
          severity: "minor",
          category: {
            in: ["grammar", "spelling", "academic_style", "clarity"],
          },
          status: "pending",
        },
        orderBy: { startIndex: "desc" },
      },
    },
  });

  if (!paper) {
    throw new Error("Paper not found.");
  }

  let revisedText = paper.revisedText;

  for (const comment of paper.comments) {
    if (comment.revisedText && comment.endIndex > comment.startIndex) {
      revisedText =
        revisedText.slice(0, comment.startIndex) +
        comment.revisedText +
        revisedText.slice(comment.endIndex);
    }
  }

  await prisma.$transaction([
    prisma.paper.update({
      where: { id: paperId },
      data: { revisedText },
    }),
    prisma.reviewComment.updateMany({
      where: {
        paperId,
        severity: "minor",
        category: {
          in: ["grammar", "spelling", "academic_style", "clarity"],
        },
        status: "pending",
      },
      data: {
        status: "accepted",
      },
    }),
  ]);

  return revisedText;
}

export const paperDetailInclude = {
  sections: true,
  comments: true,
  report: true,
} satisfies Prisma.PaperInclude;

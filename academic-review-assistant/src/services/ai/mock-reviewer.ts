import { prisma } from "@/lib/prisma";
import { serializeComment } from "@/lib/serializers";
import type { ReviewMode, ReviewResult, ReviewScore } from "@/types/review";

function toWeightedTotal(scores: ReviewScore[]) {
  return Number(
    scores
      .reduce((sum, item) => sum + (item.finalScore * item.weight) / 100, 0)
      .toFixed(1),
  );
}

export async function generateMockReview(
  paperId: string,
  mode: ReviewMode,
): Promise<ReviewResult> {
  const paper = await prisma.paper.findUnique({
    where: { id: paperId },
    include: {
      comments: { orderBy: { order: "asc" } },
      report: true,
    },
  });

  if (!paper || !paper.report) {
    throw new Error("Paper or report not found.");
  }

  const reportScores = JSON.parse(paper.report.scoresJson) as ReviewScore[];
  const filteredComments =
    mode === "language"
      ? paper.comments.filter((comment) =>
          ["grammar", "spelling", "academic_style", "clarity"].includes(
            comment.category,
          ),
        )
      : mode === "structure"
        ? paper.comments.filter((comment) =>
            ["structure", "logic", "argument", "citation"].includes(
              comment.category,
            ),
          )
        : paper.comments;

  const scores =
    mode === "language"
      ? reportScores.map((score) =>
          score.dimension === "English Language Quality"
            ? score
            : {
                ...score,
                aiScore: Math.max(60, score.aiScore - 4),
                finalScore: Math.max(60, score.finalScore - 4),
              },
        )
      : mode === "structure"
        ? reportScores.map((score) =>
            ["Structure and Logic", "Argument Quality", "Content Completeness"].includes(
              score.dimension,
            )
              ? score
              : {
                  ...score,
                  aiScore: Math.max(62, score.aiScore - 5),
                  finalScore: Math.max(62, score.finalScore - 5),
                },
          )
        : reportScores;

  return {
    documentId: paperId,
    summary:
      mode === "language"
        ? "Language review completed with a focus on grammar, academic style, and readability."
        : mode === "structure"
          ? "Content and structure review completed with emphasis on logic, support, and section alignment."
          : mode === "simulation"
            ? "Simulated academic review completed. Results do not equal a real journal decision."
            : paper.summary,
    comments: filteredComments.map((comment) => ({
      ...serializeComment(comment),
      revisedText: comment.revisedText ?? undefined,
    })),
    scores,
    majorIssues: JSON.parse(paper.report.majorIssuesJson) as string[],
    minorIssues: JSON.parse(paper.report.minorIssuesJson) as string[],
    revisionPriorities: JSON.parse(
      paper.report.revisionPrioritiesJson,
    ) as string[],
    recommendation: paper.report.recommendation as ReviewResult["recommendation"],
    overallComment: paper.report.overallComment,
  };
}

export function calculateScoreTotals(scores: ReviewScore[]) {
  const aiTotal = toWeightedTotal(
    scores.map((score) => ({ ...score, finalScore: score.aiScore })),
  );
  const teacherReady = scores.every(
    (score) => typeof score.teacherScore !== "undefined",
  );
  const teacherTotal = teacherReady
    ? toWeightedTotal(
        scores.map((score) => ({
          ...score,
          finalScore: score.teacherScore ?? score.aiScore,
        })),
      )
    : null;
  const finalTotal = toWeightedTotal(scores);

  return {
    aiTotal,
    teacherTotal,
    finalTotal,
  };
}

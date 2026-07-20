import { prisma } from "@/lib/prisma";
import { failure, handleRouteError, success } from "@/lib/api";
import { serializeReport } from "@/lib/serializers";
import { updateReportSchema } from "@/validations/report";
import { calculateScoreTotals } from "@/services/ai/mock-reviewer";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const report = await prisma.reviewReport.findUnique({
      where: { paperId: id },
    });

    if (!report) {
      return failure("Report not found.", 404);
    }

    return success(serializeReport(report));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const existing = await prisma.reviewReport.findUnique({
      where: { paperId: id },
    });

    if (!existing) {
      return failure("Report not found.", 404);
    }

    const body = updateReportSchema.parse(await request.json());
    const totals = calculateScoreTotals(body.scores);

    const report = await prisma.reviewReport.update({
      where: { paperId: id },
      data: {
        scoresJson: JSON.stringify(body.scores),
        overallComment: body.overallComment,
        majorIssuesJson: JSON.stringify(body.majorIssues),
        minorIssuesJson: JSON.stringify(body.minorIssues),
        revisionPrioritiesJson: JSON.stringify(body.revisionPriorities),
        recommendation: body.recommendation,
        teacherFinalComment: body.teacherFinalComment,
        aiTotalScore: totals.aiTotal,
        teacherTotalScore: totals.teacherTotal,
        finalTotalScore: totals.finalTotal,
      },
    });

    return success(serializeReport(report));
  } catch (error) {
    return handleRouteError(error);
  }
}

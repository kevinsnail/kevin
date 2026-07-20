import { prisma } from "@/lib/prisma";
import { failure, handleRouteError, success } from "@/lib/api";
import { serializeComment } from "@/lib/serializers";
import { createTeacherCommentSchema } from "@/validations/comment";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const paper = await prisma.paper.findUnique({ where: { id } });

    if (!paper) {
      return failure("Paper not found.", 404);
    }

    const comments = await prisma.reviewComment.findMany({
      where: { paperId: id },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    });

    return success(comments.map(serializeComment));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const paper = await prisma.paper.findUnique({ where: { id } });

    if (!paper) {
      return failure("Paper not found.", 404);
    }

    const body = createTeacherCommentSchema.parse(await request.json());
    const latest = await prisma.reviewComment.findFirst({
      where: { paperId: id },
      orderBy: { order: "desc" },
    });

    const comment = await prisma.reviewComment.create({
      data: {
        paperId: id,
        sectionId: body.sectionId,
        paragraphId: body.paragraphId,
        originalText: body.originalText,
        revisedText: body.revisedText,
        category: body.category,
        severity: body.severity,
        explanation: body.explanation,
        reason: body.reason,
        issueType: body.issueType,
        status: "edited",
        source: "teacher",
        order: (latest?.order ?? 0) + 1,
        startIndex: body.startIndex,
        endIndex: body.endIndex,
      },
    });

    return success(serializeComment(comment), { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}

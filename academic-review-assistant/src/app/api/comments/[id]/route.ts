import { prisma } from "@/lib/prisma";
import { failure, handleRouteError, success } from "@/lib/api";
import { serializeComment } from "@/lib/serializers";
import { updateCommentSchema } from "@/validations/comment";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const existing = await prisma.reviewComment.findUnique({
      where: { id },
    });

    if (!existing) {
      return failure("Comment not found.", 404);
    }

    const body = updateCommentSchema.parse(await request.json());
    const nextStatus = body.status ?? (body.revisedText ? "edited" : existing.status);

    const comment = await prisma.reviewComment.update({
      where: { id },
      data: {
        revisedText: body.revisedText,
        explanation: body.explanation,
        severity: body.severity,
        reason: body.reason,
        status: nextStatus,
      },
    });

    if (nextStatus === "accepted" && comment.revisedText) {
      const paper = await prisma.paper.findUnique({
        where: { id: comment.paperId },
      });

      if (paper && comment.endIndex > comment.startIndex) {
        const revisedText =
          paper.revisedText.slice(0, comment.startIndex) +
          comment.revisedText +
          paper.revisedText.slice(comment.endIndex);

        await prisma.paper.update({
          where: { id: comment.paperId },
          data: { revisedText },
        });
      }
    }

    return success(serializeComment(comment));
  } catch (error) {
    return handleRouteError(error);
  }
}

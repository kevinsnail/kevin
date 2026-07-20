import { failure, handleRouteError, success } from "@/lib/api";
import { rerunPaperReview } from "@/lib/paper-actions";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const reviewSchema = z.object({
  mode: z.enum(["language", "structure", "simulation", "all"]),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = reviewSchema.parse(await request.json());

    const existing = await prisma.paper.findUnique({ where: { id } });
    if (!existing) {
      return failure("Paper not found.", 404);
    }

    const paper = await rerunPaperReview(id, body.mode);
    return success(paper);
  } catch (error) {
    return handleRouteError(error);
  }
}

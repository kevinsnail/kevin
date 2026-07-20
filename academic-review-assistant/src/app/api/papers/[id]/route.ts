import { prisma } from "@/lib/prisma";
import {
  acceptMinorLanguageEdits,
  paperDetailInclude,
} from "@/lib/paper-actions";
import { failure, handleRouteError, success } from "@/lib/api";
import { serializePaperDetail } from "@/lib/serializers";
import { countWords } from "@/lib/utils";
import { updatePaperSchema } from "@/validations/paper";

async function resolveParams(
  context: { params: Promise<{ id: string }> },
): Promise<{ id: string }> {
  return context.params;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await resolveParams(context);
    const paper = await prisma.paper.findUnique({
      where: { id },
      include: paperDetailInclude,
    });

    if (!paper) {
      return failure("Paper not found.", 404);
    }

    return success(serializePaperDetail(paper));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await resolveParams(context);
    const body = updatePaperSchema.parse(await request.json());

    const existing = await prisma.paper.findUnique({
      where: { id },
    });

    if (!existing) {
      return failure("Paper not found.", 404);
    }

    if (body.action === "accept_minor_language_edits") {
      await acceptMinorLanguageEdits(id);
    }

    const paper = await prisma.paper.update({
      where: { id },
      data: {
        title: body.title,
        studentName: body.studentName,
        studentNumber: body.studentNumber,
        courseName: body.courseName,
        assignmentName: body.assignmentName,
        paperType: body.paperType,
        originalText: body.originalText,
        revisedText: body.revisedText,
        summary: body.summary,
        status: body.status,
        mode: body.mode,
        wordCount: body.originalText
          ? countWords(body.originalText)
          : existing.wordCount,
        sections: body.sections
          ? {
              deleteMany: {},
              create: body.sections.map((section) => ({
                type: section.type,
                title: section.title,
                content: section.content,
                order: section.order,
              })),
            }
          : undefined,
      },
      include: paperDetailInclude,
    });

    return success(serializePaperDetail(paper));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await resolveParams(context);
    const existing = await prisma.paper.findUnique({
      where: { id },
    });

    if (!existing) {
      return failure("Paper not found.", 404);
    }

    await prisma.paper.delete({
      where: { id },
    });

    return success({ id });
  } catch (error) {
    return handleRouteError(error);
  }
}

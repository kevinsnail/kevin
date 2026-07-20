import { prisma } from "@/lib/prisma";
import { failure, handleRouteError, success } from "@/lib/api";
import { serializeRubricTemplate } from "@/lib/serializers";
import { rubricTemplateSchema } from "@/validations/rubric";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const existing = await prisma.rubricTemplate.findUnique({ where: { id } });

    if (!existing) {
      return failure("Rubric template not found.", 404);
    }

    const body = rubricTemplateSchema.parse(await request.json());
    const rubric = await prisma.rubricTemplate.update({
      where: { id },
      data: {
        name: body.name,
        dimensionsJson: JSON.stringify(body.dimensions),
        targetLevel: body.targetLevel,
        paperType: body.paperType,
        languageRequirement: body.languageRequirement,
        wordCountRequirement: body.wordCountRequirement,
        enableInnovation: body.enableInnovation,
        enableAcademicNorms: body.enableAcademicNorms,
        isDefault: body.isDefault,
      },
    });

    return success(serializeRubricTemplate(rubric));
  } catch (error) {
    return handleRouteError(error);
  }
}

import { prisma } from "@/lib/prisma";
import { handleRouteError, success } from "@/lib/api";
import { serializeRubricTemplate } from "@/lib/serializers";
import { rubricTemplateSchema } from "@/validations/rubric";

export async function GET() {
  try {
    const rubrics = await prisma.rubricTemplate.findMany({
      orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
    });

    return success(rubrics.map(serializeRubricTemplate));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = rubricTemplateSchema.parse(await request.json());
    const rubric = await prisma.rubricTemplate.create({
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

    return success(serializeRubricTemplate(rubric), { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}

import { RubricSettings } from "@/features/rubric/rubric-settings";
import { prisma } from "@/lib/prisma";
import { serializeRubricTemplate } from "@/lib/serializers";

export default async function RubricPage() {
  const rubrics = await prisma.rubricTemplate.findMany({
    orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
  });

  return <RubricSettings initialRubrics={rubrics.map(serializeRubricTemplate)} />;
}

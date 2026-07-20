import { prisma } from "@/lib/prisma";
import { success, handleRouteError } from "@/lib/api";
import { createPaperWithSections } from "@/lib/paper-actions";
import { serializePaperListItem } from "@/lib/serializers";
import { createPaperSchema } from "@/validations/paper";

export async function GET() {
  try {
    const papers = await prisma.paper.findMany({
      orderBy: { updatedAt: "desc" },
    });

    return success(papers.map(serializePaperListItem));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = createPaperSchema.parse(await request.json());
    const paper = await createPaperWithSections(body);
    return success(paper, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}

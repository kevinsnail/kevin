import { HomePage } from "@/features/home/home-page";
import { prisma } from "@/lib/prisma";
import { serializePaperListItem } from "@/lib/serializers";

export default async function Page() {
  const papers = await prisma.paper.findMany({
    orderBy: { updatedAt: "desc" },
    take: 6,
  });

  return <HomePage recentPapers={papers.map(serializePaperListItem)} />;
}

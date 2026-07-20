import { notFound } from "next/navigation";

import { ReviewWorkspace } from "@/features/review/review-workspace";
import { prisma } from "@/lib/prisma";
import { serializePaperDetail } from "@/lib/serializers";

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const paper = await prisma.paper.findUnique({
    where: { id },
    include: {
      sections: true,
      comments: true,
      report: true,
    },
  });

  if (!paper) {
    notFound();
  }

  return <ReviewWorkspace initialPaper={serializePaperDetail(paper)} />;
}

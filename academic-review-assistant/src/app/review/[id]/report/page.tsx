import { notFound } from "next/navigation";

import { ReportPage } from "@/features/report/report-page";
import { prisma } from "@/lib/prisma";
import { serializePaperDetail } from "@/lib/serializers";

export default async function ReviewReportPage({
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

  return <ReportPage paper={serializePaperDetail(paper)} />;
}

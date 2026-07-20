import type {
  Paper,
  ReviewComment,
  ReviewReport,
  RubricTemplate,
  Section,
} from "@prisma/client";

import type {
  PaperDetail,
  PaperListItem,
  ReviewCommentItem,
  ReviewReportDetail,
  ReviewScore,
  RubricTemplateDetail,
  SectionItem,
} from "@/types/review";

export function serializeSection(section: Section): SectionItem {
  return {
    id: section.id,
    type: section.type as SectionItem["type"],
    title: section.title,
    content: section.content,
    order: section.order,
  };
}

export function serializeComment(comment: ReviewComment): ReviewCommentItem {
  return {
    id: comment.id,
    paperId: comment.paperId,
    sectionId: comment.sectionId,
    paragraphId: comment.paragraphId,
    originalText: comment.originalText,
    revisedText: comment.revisedText,
    category: comment.category as ReviewCommentItem["category"],
    severity: comment.severity as ReviewCommentItem["severity"],
    explanation: comment.explanation,
    reason: comment.reason,
    issueType: comment.issueType,
    status: comment.status as ReviewCommentItem["status"],
    source: comment.source as ReviewCommentItem["source"],
    order: comment.order,
    startIndex: comment.startIndex,
    endIndex: comment.endIndex,
  };
}

export function serializeReport(report: ReviewReport): ReviewReportDetail {
  return {
    id: report.id,
    paperId: report.paperId,
    scores: JSON.parse(report.scoresJson) as ReviewScore[],
    overallComment: report.overallComment,
    majorIssues: JSON.parse(report.majorIssuesJson) as string[],
    minorIssues: JSON.parse(report.minorIssuesJson) as string[],
    revisionPriorities: JSON.parse(report.revisionPrioritiesJson) as string[],
    recommendation: report.recommendation as ReviewReportDetail["recommendation"],
    teacherFinalComment: report.teacherFinalComment,
    aiTotalScore: report.aiTotalScore,
    teacherTotalScore: report.teacherTotalScore,
    finalTotalScore: report.finalTotalScore,
    updatedAt: report.updatedAt.toISOString(),
  };
}

export function serializePaperListItem(paper: Paper): PaperListItem {
  return {
    id: paper.id,
    title: paper.title,
    studentName: paper.studentName,
    studentNumber: paper.studentNumber,
    courseName: paper.courseName,
    assignmentName: paper.assignmentName,
    paperType: paper.paperType,
    wordCount: paper.wordCount,
    status: paper.status,
    mode: paper.mode as PaperListItem["mode"],
    updatedAt: paper.updatedAt.toISOString(),
    createdAt: paper.createdAt.toISOString(),
  };
}

export function serializePaperDetail(
  paper: Paper & {
    sections: Section[];
    comments: ReviewComment[];
    report: ReviewReport | null;
  },
): PaperDetail {
  return {
    ...serializePaperListItem(paper),
    abstract: paper.abstract,
    keywords: paper.keywords,
    originalText: paper.originalText,
    revisedText: paper.revisedText,
    summary: paper.summary,
    metadata: JSON.parse(paper.metadataJson) as Record<string, string>,
    sections: paper.sections
      .sort((a, b) => a.order - b.order)
      .map(serializeSection),
    comments: paper.comments
      .sort((a, b) => a.order - b.order)
      .map(serializeComment),
    report: paper.report ? serializeReport(paper.report) : null,
  };
}

export function serializeRubricTemplate(
  rubric: RubricTemplate,
): RubricTemplateDetail {
  return {
    id: rubric.id,
    name: rubric.name,
    dimensions: JSON.parse(rubric.dimensionsJson) as RubricTemplateDetail["dimensions"],
    targetLevel: rubric.targetLevel,
    paperType: rubric.paperType,
    languageRequirement: rubric.languageRequirement,
    wordCountRequirement: rubric.wordCountRequirement,
    enableInnovation: rubric.enableInnovation,
    enableAcademicNorms: rubric.enableAcademicNorms,
    isDefault: rubric.isDefault,
    updatedAt: rubric.updatedAt.toISOString(),
  };
}

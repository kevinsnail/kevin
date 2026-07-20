export type ReviewMode = "language" | "structure" | "simulation" | "all";

export type SectionType =
  | "title"
  | "abstract"
  | "keywords"
  | "introduction"
  | "body"
  | "conclusion"
  | "references"
  | "custom";

export type CommentCategory =
  | "grammar"
  | "spelling"
  | "academic_style"
  | "clarity"
  | "logic"
  | "structure"
  | "argument"
  | "citation";

export type CommentSeverity = "critical" | "major" | "minor" | "suggestion";

export type CommentStatus = "pending" | "accepted" | "rejected" | "edited";

export type Recommendation =
  | "accept"
  | "minor_revision"
  | "major_revision"
  | "reject";

export interface SectionItem {
  id: string;
  type: SectionType;
  title: string;
  content: string;
  order: number;
}

export interface ReviewCommentItem {
  id: string;
  paperId: string;
  sectionId: string;
  paragraphId: string;
  originalText: string;
  revisedText?: string | null;
  category: CommentCategory;
  severity: CommentSeverity;
  explanation: string;
  reason: string;
  issueType: string;
  status: CommentStatus;
  source: "ai" | "teacher";
  order: number;
  startIndex: number;
  endIndex: number;
}

export interface ReviewScore {
  dimension: string;
  aiScore: number;
  teacherScore?: number;
  finalScore: number;
  weight: number;
  explanation: string;
}

export interface ReviewResult {
  documentId: string;
  summary: string;
  comments: ReviewCommentItem[];
  scores: ReviewScore[];
  majorIssues: string[];
  minorIssues: string[];
  revisionPriorities: string[];
  recommendation: Recommendation;
  overallComment: string;
}

export interface PaperListItem {
  id: string;
  title: string;
  studentName: string;
  studentNumber: string;
  courseName: string;
  assignmentName: string;
  paperType: string;
  wordCount: number;
  status: string;
  mode: ReviewMode;
  updatedAt: string;
  createdAt: string;
}

export interface ReviewReportDetail {
  id: string;
  paperId: string;
  scores: ReviewScore[];
  overallComment: string;
  majorIssues: string[];
  minorIssues: string[];
  revisionPriorities: string[];
  recommendation: Recommendation;
  teacherFinalComment: string;
  aiTotalScore: number;
  teacherTotalScore?: number | null;
  finalTotalScore: number;
  updatedAt: string;
}

export interface PaperDetail extends PaperListItem {
  abstract: string;
  keywords: string;
  originalText: string;
  revisedText: string;
  summary: string;
  metadata: Record<string, string>;
  sections: SectionItem[];
  comments: ReviewCommentItem[];
  report: ReviewReportDetail | null;
}

export interface RubricDimension {
  key: string;
  label: string;
  weight: number;
  description: string;
}

export interface RubricTemplateDetail {
  id: string;
  name: string;
  dimensions: RubricDimension[];
  targetLevel: string;
  paperType: string;
  languageRequirement: string;
  wordCountRequirement: string;
  enableInnovation: boolean;
  enableAcademicNorms: boolean;
  isDefault: boolean;
  updatedAt: string;
}

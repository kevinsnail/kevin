import { z } from "zod";

export const reviewScoreSchema = z.object({
  dimension: z.string(),
  aiScore: z.number().min(0).max(100),
  teacherScore: z.number().min(0).max(100).optional(),
  finalScore: z.number().min(0).max(100),
  weight: z.number().min(0).max(100),
  explanation: z.string().min(1),
});

export const updateReportSchema = z.object({
  scores: z.array(reviewScoreSchema).min(1),
  overallComment: z.string().min(1),
  majorIssues: z.array(z.string()).min(1),
  minorIssues: z.array(z.string()).min(1),
  revisionPriorities: z.array(z.string()).min(1),
  recommendation: z.enum([
    "accept",
    "minor_revision",
    "major_revision",
    "reject",
  ]),
  teacherFinalComment: z.string().default(""),
});

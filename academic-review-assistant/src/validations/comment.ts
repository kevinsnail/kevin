import { z } from "zod";

export const updateCommentSchema = z.object({
  revisedText: z.string().optional(),
  explanation: z.string().optional(),
  status: z.enum(["pending", "accepted", "rejected", "edited"]).optional(),
  severity: z.enum(["critical", "major", "minor", "suggestion"]).optional(),
  reason: z.string().optional(),
});

export const createTeacherCommentSchema = z.object({
  sectionId: z.string(),
  paragraphId: z.string().min(1),
  originalText: z.string().min(1),
  revisedText: z.string().optional(),
  category: z.enum([
    "grammar",
    "spelling",
    "academic_style",
    "clarity",
    "logic",
    "structure",
    "argument",
    "citation",
  ]),
  severity: z.enum(["critical", "major", "minor", "suggestion"]),
  explanation: z.string().min(1),
  reason: z.string().min(1),
  issueType: z.string().min(1),
  startIndex: z.number().int().min(0).default(0),
  endIndex: z.number().int().min(0).default(0),
});

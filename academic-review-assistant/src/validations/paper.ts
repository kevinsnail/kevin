import { z } from "zod";

export const sectionSchema = z.object({
  id: z.string().optional(),
  type: z.enum([
    "title",
    "abstract",
    "keywords",
    "introduction",
    "body",
    "conclusion",
    "references",
    "custom",
  ]),
  title: z.string().min(1),
  content: z.string().min(1),
  order: z.number().int().min(0),
});

export const createPaperSchema = z.object({
  title: z.string().min(1, "Title is required."),
  studentName: z.string().min(1, "Student name is required."),
  studentNumber: z.string().min(1, "Student number is required."),
  courseName: z.string().min(1, "Course name is required."),
  assignmentName: z.string().min(1, "Assignment name is required."),
  paperType: z.string().min(1, "Paper type is required."),
  mode: z.enum(["language", "structure", "simulation", "all"]),
  originalText: z.string().min(100, "Please provide at least 100 characters."),
  abstract: z.string().default(""),
  keywords: z.string().default(""),
  revisedText: z.string().optional(),
  sections: z.array(sectionSchema).optional(),
});

export const updatePaperSchema = z.object({
  title: z.string().min(1).optional(),
  studentName: z.string().min(1).optional(),
  studentNumber: z.string().min(1).optional(),
  courseName: z.string().min(1).optional(),
  assignmentName: z.string().min(1).optional(),
  paperType: z.string().min(1).optional(),
  originalText: z.string().min(1).optional(),
  revisedText: z.string().min(1).optional(),
  summary: z.string().optional(),
  status: z.string().optional(),
  mode: z.enum(["language", "structure", "simulation", "all"]).optional(),
  sections: z.array(sectionSchema).optional(),
  action: z.enum(["accept_minor_language_edits"]).optional(),
});

export const parsePaperSchema = z.object({
  rawText: z.string().optional(),
  fileName: z.string().optional(),
  fileBase64: z.string().optional(),
});

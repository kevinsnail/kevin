import { z } from "zod";

export const rubricDimensionSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  weight: z.number().min(0).max(100),
  description: z.string().min(1),
});

export const rubricTemplateSchema = z
  .object({
    name: z.string().min(1),
    dimensions: z.array(rubricDimensionSchema).min(1),
    targetLevel: z.string().min(1),
    paperType: z.string().min(1),
    languageRequirement: z.string().min(1),
    wordCountRequirement: z.string().min(1),
    enableInnovation: z.boolean(),
    enableAcademicNorms: z.boolean(),
    isDefault: z.boolean().optional().default(false),
  })
  .superRefine((value, ctx) => {
    const totalWeight = value.dimensions.reduce(
      (sum, dimension) => sum + dimension.weight,
      0,
    );

    if (Math.round(totalWeight) !== 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Rubric weights must add up to 100.",
        path: ["dimensions"],
      });
    }
  });

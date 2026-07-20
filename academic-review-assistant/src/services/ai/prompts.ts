import type { ReviewMode } from "@/types/review";

export function buildReviewPrompt(mode: ReviewMode, paperText: string) {
  return `
You are Academic Review Assistant, an academic English paper reviewer for university teachers.
Review mode: ${mode}

Return JSON only with:
- summary
- comments
- scores
- majorIssues
- minorIssues
- revisionPriorities
- recommendation
- overallComment

Do not claim this equals real journal peer review. Label simulation as "simulated academic review".

Paper:
${paperText}
`.trim();
}

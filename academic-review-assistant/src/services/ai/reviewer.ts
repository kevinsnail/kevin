import {
  reviewResultJsonSchema,
  reviewResultSchema,
} from "@/services/ai/schemas";
import type { ReviewMode, ReviewResult } from "@/types/review";

import { generateMockReview } from "./mock-reviewer";
import { buildReviewPrompt } from "./prompts";

interface ResponsesApiOutputText {
  type: "output_text";
  text: string;
}

interface ResponsesApiMessage {
  type: "message";
  content?: Array<
    | ResponsesApiOutputText
    | {
        type: string;
        text?: string;
        refusal?: string;
      }
  >;
}

interface ResponsesApiPayload {
  output_text?: string;
  output?: ResponsesApiMessage[];
}

function resolveResponsesEndpoint(baseUrl: string) {
  const trimmed = baseUrl.replace(/\/+$/, "");

  if (trimmed.endsWith("/responses")) {
    return trimmed;
  }

  if (/\/v\d+(\.\d+)?$/.test(trimmed)) {
    return `${trimmed}/responses`;
  }

  return `${trimmed}/v1/responses`;
}

function extractStructuredText(payload: ResponsesApiPayload) {
  if (typeof payload.output_text === "string" && payload.output_text.trim()) {
    return payload.output_text;
  }

  for (const item of payload.output ?? []) {
    if (item.type !== "message" || !item.content) {
      continue;
    }

    for (const contentItem of item.content) {
      if (
        contentItem.type === "output_text" &&
        typeof contentItem.text === "string" &&
        contentItem.text.trim()
      ) {
        return contentItem.text;
      }
    }
  }

  return null;
}

async function fallbackMockReview(paperId: string, mode: ReviewMode) {
  return reviewResultSchema.parse(await generateMockReview(paperId, mode));
}

export async function generateReviewResult(
  paperId: string,
  paperText: string,
  mode: ReviewMode,
): Promise<ReviewResult> {
  const useMock = process.env.USE_MOCK_AI !== "false";

  if (useMock) {
    return fallbackMockReview(paperId, mode);
  }

  const apiKey = process.env.AI_API_KEY;
  const baseUrl = process.env.AI_BASE_URL;
  const model = process.env.AI_MODEL;

  if (!apiKey || !baseUrl || !model) {
    return fallbackMockReview(paperId, mode);
  }

  const endpoint = resolveResponsesEndpoint(baseUrl);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        input: [
          {
            role: "user",
            content: [
              {
                type: "input_text",
                text: buildReviewPrompt(mode, paperText),
              },
            ],
          },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "academic_review_result",
            strict: true,
            schema: reviewResultJsonSchema,
          },
        },
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      console.warn(
        `AI request failed with status ${response.status}. Falling back to mock review.`,
      );
      return fallbackMockReview(paperId, mode);
    }

    const payload = (await response.json()) as ResponsesApiPayload;
    const rawText = extractStructuredText(payload);

    if (!rawText) {
      console.warn("AI response had no structured text. Falling back to mock review.");
      return fallbackMockReview(paperId, mode);
    }

    return reviewResultSchema.parse(JSON.parse(rawText));
  } catch (error) {
    console.warn("AI request threw an error. Falling back to mock review.", error);
    return fallbackMockReview(paperId, mode);
  }
}

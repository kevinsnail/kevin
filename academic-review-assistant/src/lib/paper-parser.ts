import mammoth from "mammoth";

import { countWords } from "@/lib/utils";
import type { SectionItem, SectionType } from "@/types/review";

const headingMatchers: Array<{
  heading: string;
  type: SectionType;
}> = [
  { heading: "abstract", type: "abstract" },
  { heading: "keywords", type: "keywords" },
  { heading: "introduction", type: "introduction" },
  { heading: "conclusion", type: "conclusion" },
  { heading: "references", type: "references" },
];

export interface ParsedPaperPayload {
  title: string;
  abstract: string;
  keywords: string;
  originalText: string;
  wordCount: number;
  sections: SectionItem[];
}

function splitParagraphs(rawText: string) {
  return rawText
    .replace(/\r/g, "")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
}

function buildSectionsFromText(rawText: string): SectionItem[] {
  const blocks = splitParagraphs(rawText);
  const sections: SectionItem[] = [];
  let currentType: SectionType = "body";
  let currentTitle = "Body";

  blocks.forEach((block, index) => {
    if (index === 0 && block.length < 120) {
      sections.push({
        id: `section-${sections.length}`,
        type: "title",
        title: "Title",
        content: block,
        order: sections.length,
      });
      return;
    }

    const lower = block.toLowerCase();
    const matchedHeading = headingMatchers.find(
      ({ heading }) => lower === heading || lower.startsWith(`${heading}\n`),
    );

    if (matchedHeading) {
      const content = block
        .split("\n")
        .slice(1)
        .join("\n")
        .trim();

      currentType = matchedHeading.type;
      currentTitle =
        matchedHeading.heading.charAt(0).toUpperCase() +
        matchedHeading.heading.slice(1);

      sections.push({
        id: `section-${sections.length}`,
        type: currentType,
        title: currentTitle,
        content,
        order: sections.length,
      });
      return;
    }

    const headingLike = block.split("\n")[0]?.trim() ?? "";
    if (
      headingLike.length > 0 &&
      headingLike.length < 80 &&
      /^[A-Z][A-Za-z0-9\s'’:-]+$/.test(headingLike) &&
      block.includes("\n")
    ) {
      currentType = /reference/i.test(headingLike)
        ? "references"
        : /conclusion/i.test(headingLike)
          ? "conclusion"
          : /introduction/i.test(headingLike)
            ? "introduction"
            : "body";
      currentTitle = headingLike;
      sections.push({
        id: `section-${sections.length}`,
        type: currentType,
        title: currentTitle,
        content: block.split("\n").slice(1).join("\n").trim(),
        order: sections.length,
      });
      return;
    }

    sections.push({
      id: `section-${sections.length}`,
      type: currentType,
      title:
        currentType === "body"
          ? `Body Section ${sections.filter((item) => item.type === "body").length + 1}`
          : currentTitle,
      content: block,
      order: sections.length,
    });
  });

  return sections;
}

export function parsePaperText(rawText: string): ParsedPaperPayload {
  const cleanedText = rawText.replace(/\r/g, "").trim();
  const sections = buildSectionsFromText(cleanedText);
  const titleSection = sections.find((section) => section.type === "title");
  const abstractSection = sections.find((section) => section.type === "abstract");
  const keywordsSection = sections.find((section) => section.type === "keywords");

  return {
    title: titleSection?.content || titleSection?.title || "Untitled Paper",
    abstract: abstractSection?.content ?? "",
    keywords: keywordsSection?.content ?? "",
    originalText: cleanedText,
    wordCount: countWords(cleanedText),
    sections,
  };
}

export async function parseDocxFile(base64Content: string) {
  const buffer = Buffer.from(base64Content, "base64");
  const result = await mammoth.extractRawText({ buffer });
  return parsePaperText(result.value);
}

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function countWords(text: string) {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function labelForSeverity(severity: string) {
  switch (severity) {
    case "critical":
      return "Serious issue";
    case "major":
      return "Important issue";
    case "minor":
      return "General issue";
    default:
      return "Suggestion";
  }
}

export function labelForRecommendation(recommendation: string) {
  switch (recommendation) {
    case "accept":
      return "Acceptable";
    case "minor_revision":
      return "Pass after minor revision";
    case "major_revision":
      return "Resubmit after major revision";
    default:
      return "Not recommended for approval";
  }
}

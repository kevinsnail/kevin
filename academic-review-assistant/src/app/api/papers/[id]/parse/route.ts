import { failure, handleRouteError, success } from "@/lib/api";
import { parseDocxFile, parsePaperText } from "@/lib/paper-parser";
import { parsePaperSchema } from "@/validations/paper";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await context.params;
    const body = parsePaperSchema.parse(await request.json());

    if (!body.rawText && !body.fileBase64) {
      return failure("Please provide paper text or a .docx file.", 400);
    }

    const parsed = body.fileBase64
      ? await parseDocxFile(body.fileBase64)
      : parsePaperText(body.rawText ?? "");

    return success(parsed);
  } catch (error) {
    return handleRouteError(error);
  }
}

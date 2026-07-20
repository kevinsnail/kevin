import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function success<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(
    {
      success: true,
      data,
    },
    init,
  );
}

export function failure(
  message: string,
  status = 400,
  issues?: { path: string; message: string }[],
) {
  return NextResponse.json(
    {
      success: false,
      error: {
        message,
        issues,
      },
    },
    { status },
  );
}

export function fromZodError(error: ZodError) {
  return failure(
    "Validation failed.",
    400,
    error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    })),
  );
}

export function handleRouteError(error: unknown) {
  if (error instanceof ZodError) {
    return fromZodError(error);
  }

  console.error(error);
  return failure("An unexpected error occurred. Please try again later.", 500);
}

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getSystemStatusSnapshot,
  validateSystemStatusRequest,
} from "@/lib/system-status-service";

/**
 * The status endpoint stays intentionally strict so monitoring traffic never
 * becomes an unvalidated entry point into the application.
 */
export async function GET(
  request: NextRequest,
): Promise<NextResponse | NextResponse<{ message: string }>> {
  try {
    validateSystemStatusRequest(request);
  } catch (validationError) {
    if (validationError instanceof z.ZodError) {
      return NextResponse.json(
        {
          message:
            "Unexpected query parameters were provided to the system status endpoint.",
        },
        {
          status: 400,
          headers: {
            "Cache-Control": "no-store, max-age=0",
          },
        },
      );
    }

    throw validationError;
  }

  const systemStatusSnapshot = await getSystemStatusSnapshot();

  return NextResponse.json(systemStatusSnapshot, {
    status: 200,
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}

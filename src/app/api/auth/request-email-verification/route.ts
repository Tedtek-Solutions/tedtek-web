import type { NextRequest } from "next/server";

import {
  handleRequestEmailVerification,
} from "@/lib/server/email-verification-handlers";

export async function POST(
  request: NextRequest,
) {
  return handleRequestEmailVerification(
    request,
  );
}
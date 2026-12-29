import type { NextRequest } from "next/server";

import {
  handleVerifyEmail,
} from "@/lib/server/email-verification-handlers";

export async function POST(
  request: NextRequest,
) {
  return handleVerifyEmail(request);
}
import type { NextRequest } from "next/server";

import {
  handleForgotPassword,
} from "@/lib/server/password-recovery-handlers";

export async function POST(
  request: NextRequest,
) {
  return handleForgotPassword(request);
}
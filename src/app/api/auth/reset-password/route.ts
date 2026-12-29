import type { NextRequest } from "next/server";

import {
  handleResetPassword,
} from "@/lib/server/password-recovery-handlers";

export async function POST(
  request: NextRequest,
) {
  return handleResetPassword(request);
}
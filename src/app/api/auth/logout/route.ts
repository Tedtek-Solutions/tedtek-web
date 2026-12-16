import type { NextRequest } from "next/server";

import {
  handleLogout,
} from "@/lib/server/auth-handlers";

export async function POST(
  request: NextRequest,
) {
  return handleLogout(request);
}
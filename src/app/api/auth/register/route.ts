import type { NextRequest } from "next/server";

import {
  handleAuthentication,
} from "@/lib/server/auth-handlers";

export async function POST(
  request: NextRequest,
) {
  return handleAuthentication(
    request,
    "register",
  );
}
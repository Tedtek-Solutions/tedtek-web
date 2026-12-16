import type { NextRequest } from "next/server";

import {
  handleCurrentCustomer,
} from "@/lib/server/auth-handlers";

export async function GET(
  request: NextRequest,
) {
  return handleCurrentCustomer(request);
}
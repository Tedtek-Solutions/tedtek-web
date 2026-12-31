import type {
  NextRequest,
} from "next/server";

import {
  handleWebsiteEntitlement,
} from "@/lib/server/entitlement-handlers";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  const { id } = await context.params;

  return handleWebsiteEntitlement(
    request,
    id,
  );
}
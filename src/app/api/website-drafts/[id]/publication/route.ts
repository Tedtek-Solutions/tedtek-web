import type { NextRequest } from "next/server";

import {
  handleWebsitePublication,
} from "@/lib/server/publication-handlers";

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

  return handleWebsitePublication(
    request,
    id,
    "get",
  );
}

export async function POST(
  request: NextRequest,
  context: RouteContext,
) {
  const { id } = await context.params;

  return handleWebsitePublication(
    request,
    id,
    "publish",
  );
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  const { id } = await context.params;

  return handleWebsitePublication(
    request,
    id,
    "unpublish",
  );
}
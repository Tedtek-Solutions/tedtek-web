import type { NextRequest } from "next/server";

import {
  handleGetWebsiteDraft,
  handleUpdateWebsiteDraft,
  handleDeleteWebsiteDraft,
} from "@/lib/server/website-draft-detail-handlers";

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

  return handleGetWebsiteDraft(
    request,
    id,
  );
}

export async function PUT(
  request: NextRequest,
  context: RouteContext,
) {
  const { id } = await context.params;

  return handleUpdateWebsiteDraft(
    request,
    id,
  );
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  const { id } = await context.params;

  return handleDeleteWebsiteDraft(
    request,
    id,
  );
}
import type { NextRequest } from "next/server";

import {
  handleCreateWebsiteDraft,
  handleListWebsiteDrafts,
} from "@/lib/server/website-draft-handlers";

export async function POST(
  request: NextRequest,
) {
  return handleCreateWebsiteDraft(request);
}

export async function GET(
  request: NextRequest,
) {
  return handleListWebsiteDrafts(request);
}
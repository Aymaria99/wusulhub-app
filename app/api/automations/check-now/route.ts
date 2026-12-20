import { NextResponse } from "next/server";
import { getRedisConnection } from "@/lib/queue/client";
import { reconcileComments } from "@/lib/polling/comment-reconciler";
import {
  canManageCampaigns,
  getCurrentWorkspaceContext,
} from "@/lib/workspace-access";

// "Check now": runs the comment sweep the worker normally runs every 90
// minutes, for this workspace only. Useful while testing (webhooks are not
// delivered until the Meta app is live). A short per-workspace cooldown keeps
// repeated clicks from hammering Instagram's comment API (error 368).
const COOLDOWN_SECONDS = 30;

export async function POST() {
  const context = await getCurrentWorkspaceContext();
  if (!context) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canManageCampaigns(context)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const key = `check-now:${context.workspaceId}`;
  try {
    const ok = await getRedisConnection().set(key, "1", "EX", COOLDOWN_SECONDS, "NX");
    if (ok !== "OK") {
      return NextResponse.json(
        { error: `Please wait ${COOLDOWN_SECONDS} seconds between checks` },
        { status: 429 }
      );
    }
  } catch {
    // Redis down: the sweep would fail to enqueue anyway.
    return NextResponse.json({ error: "Queue unavailable" }, { status: 503 });
  }

  try {
    const summary = await reconcileComments({ workspaceId: context.workspaceId });
    return NextResponse.json(summary);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

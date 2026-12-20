import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { parseSignedRequest, readSignedRequest } from "@/lib/meta/signed-request";
import { removeInstagramAccountData } from "@/lib/meta/account-removal";

// Meta calls this when someone removes WusulHub from their Instagram account.
export async function POST(request: NextRequest) {
  const payload = parseSignedRequest(await readSignedRequest(request));
  if (!payload?.user_id) {
    return NextResponse.json({ success: false, error: "Invalid signed_request" }, { status: 400 });
  }
  const userId = String(payload.user_id);
  const removed = await removeInstagramAccountData(userId);

  await prisma.operationalEvent.create({
    data: {
      workspaceId: removed[0]?.workspaceId ?? null,
      source: "SYSTEM",
      level: "INFO",
      message: "Instagram account deauthorized the app",
      payload: { kind: "deauthorize", removedAccounts: removed.length },
    },
  });

  return NextResponse.json({ success: true });
}

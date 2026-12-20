import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { getBaseUrl } from "@/lib/env";
import { parseSignedRequest, readSignedRequest } from "@/lib/meta/signed-request";
import { removeInstagramAccountData } from "@/lib/meta/account-removal";

// Meta calls this when someone asks for their data to be deleted. We delete
// right away and answer with a status page URL and a confirmation code.
export async function POST(request: NextRequest) {
  const payload = parseSignedRequest(await readSignedRequest(request));
  if (!payload?.user_id) {
    return NextResponse.json({ error: "Invalid signed_request" }, { status: 400 });
  }
  const userId = String(payload.user_id);
  const removed = await removeInstagramAccountData(userId);
  const confirmationCode = randomBytes(8).toString("hex");

  await prisma.operationalEvent.create({
    data: {
      workspaceId: removed[0]?.workspaceId ?? null,
      source: "SYSTEM",
      level: "INFO",
      message: `Data deletion request ${confirmationCode} completed`,
      payload: {
        kind: "data_deletion",
        confirmationCode,
        removedAccounts: removed.length,
      },
    },
  });

  const base = getBaseUrl().replace(/\/$/, "");
  return NextResponse.json({
    url: `${base}/deletion-status?code=${confirmationCode}`,
    confirmation_code: confirmationCode,
  });
}

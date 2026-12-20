import { prisma } from "@/lib/db/client";
import { invalidateSettingsCache } from "@/lib/server/settings";
import { invalidateWorkspaceStats } from "@/lib/server/stats";

// Removes every connected Instagram account with this Instagram user id, and
// with it (by cascade) its campaigns, DM logs, link clicks and snapshots.
export async function removeInstagramAccountData(instagramUserId: string) {
  const accounts = await prisma.instagramAccount.findMany({
    where: { instagramId: instagramUserId },
    select: { id: true, workspaceId: true },
  });
  if (accounts.length > 0) {
    await prisma.instagramAccount.deleteMany({
      where: { instagramId: instagramUserId },
    });
    for (const workspaceId of new Set(accounts.map((a) => a.workspaceId))) {
      invalidateWorkspaceStats(workspaceId);
      invalidateSettingsCache(workspaceId);
    }
  }
  return accounts;
}

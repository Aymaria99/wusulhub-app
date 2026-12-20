import type { Metadata } from "next";
import LegalShell from "@/components/legal-shell";
import { prisma } from "@/lib/db/client";

export const metadata: Metadata = {
  title: "Data Deletion - WusulHub",
  description:
    "How WusulHub customers can disconnect Instagram and request account or campaign data deletion.",
};

async function findDeletionRequest(code: string) {
  if (!/^[a-f0-9]{16}$/.test(code)) return null;
  try {
    return await prisma.operationalEvent.findFirst({
      where: {
        source: "SYSTEM",
        payload: { path: ["confirmationCode"], equals: code },
      },
      select: { createdAt: true },
    });
  } catch {
    return null;
  }
}

export default async function DataDeletionPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string | string[] }>;
}) {
  const params = await searchParams;
  const code = typeof params.code === "string" ? params.code.toLowerCase() : null;
  const request = code ? await findDeletionRequest(code) : null;

  return (
    <LegalShell
      title="Data Deletion"
      description="How to remove your WusulHub account, workspace, Instagram, and campaign data."
      updatedAt="May 24, 2026"
    >
      {code ? (
        <section>
          <h2 className="text-xl font-bold text-white">Your deletion request</h2>
          {request ? (
            <p className="mt-3">
              Request <span className="font-mono">{code}</span> was received on{" "}
              {request.createdAt.toUTCString()} and is complete. The connected
              Instagram account and its campaigns, DM logs, link clicks, and
              snapshots were deleted.
            </p>
          ) : (
            <p className="mt-3">
              We could not find a request with code{" "}
              <span className="font-mono">{code}</span>. Contact
              support@wusulhub.online and include this code.
            </p>
          )}
        </section>
      ) : null}

      <section>
        <h2 className="text-xl font-bold text-white">Disconnect Instagram</h2>
        <p className="mt-3">
          Sign in, open Settings, and select Disconnect. This permanently
          removes the connected account, its campaigns, DM logs, analytics,
          tracked links, and follower-history data from that workspace.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">Remove WusulHub from Instagram</h2>
        <p className="mt-3">
          You can also remove WusulHub from your Instagram account settings,
          or ask Meta to delete your data. When Meta tells us, we delete the
          connected account and all of its data automatically, and you get a
          confirmation code you can check on this page.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">Delete Workspace Data</h2>
        <p className="mt-3">
          To delete workspace, campaign, log, webhook, billing reference, and
          operational diagnostic data, contact support from the email address
          used to sign in. Include the workspace name and the Instagram username
          connected to the workspace.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">Verification</h2>
        <p className="mt-3">
          We may ask you to verify control of the email address or connected
          business account before deleting data. Deletion requests are processed
          as quickly as practical unless retention is required for legal,
          billing, fraud prevention, or security reasons.
        </p>
      </section>
    </LegalShell>
  );
}

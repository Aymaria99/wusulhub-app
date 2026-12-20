import type { Metadata } from "next";
import LegalShell from "@/components/legal-shell";
import { prisma } from "@/lib/db/client";

export const metadata: Metadata = {
  title: "Deletion Status - WusulHub",
  description: "Check the status of a WusulHub data deletion request.",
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

export default async function DeletionStatusPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string | string[] }>;
}) {
  const params = await searchParams;
  const code = typeof params.code === "string" ? params.code.toLowerCase() : null;
  const request = code ? await findDeletionRequest(code) : null;

  return (
    <LegalShell
      title="Deletion Status"
      description="The status of a data deletion request sent to WusulHub through Meta."
      updatedAt="December 20, 2026"
    >
      <section>
        {!code ? (
          <p>
            Add the confirmation code you received to this page&apos;s address
            to see its status, or email support@wusulhub.online.
          </p>
        ) : request ? (
          <p>
            Request <span className="font-mono">{code}</span> was received on{" "}
            {request.createdAt.toUTCString()} and is complete. The connected
            Instagram account and its campaigns, DM logs, link clicks, and
            snapshots were deleted.
          </p>
        ) : (
          <p>
            We could not find a request with code{" "}
            <span className="font-mono">{code}</span>. Email
            support@wusulhub.online and include this code.
          </p>
        )}
      </section>
      <section>
        <p className="mt-3">
          More about how deletion works:{" "}
          <a className="underline" href="https://wusulhub.online/data-deletion.html">
            Data Deletion
          </a>
          .
        </p>
      </section>
    </LegalShell>
  );
}

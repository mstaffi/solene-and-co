import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { InvitationExperience } from "@/components/invitation/InvitationExperience";
import { getCurrentUser } from "@/lib/auth";
import { getOwnedInvitation } from "@/lib/invitations";
import { getTemplate } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Preview · Solène Digital Studio",
  robots: { index: false },
};

export default function PreviewPage({ params }: PageProps<"/dashboard/[id]/preview">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-cream" />}>
      <Preview params={params} />
    </Suspense>
  );
}

async function Preview({ params }: Pick<PageProps<"/dashboard/[id]/preview">, "params">) {
  const { id } = await params;
  const user = await getCurrentUser();
  const invitation = user ? await getOwnedInvitation(id, user.id) : null;
  const template = getTemplate(invitation?.templateId);
  if (!invitation || !template) {
    return (
      <main className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="font-display text-4xl">Preview unavailable</h1>
        <p className="mt-3 font-serif text-lg text-stone">Sign in with the account that owns this invitation.</p>
        <Link href="/dashboard" className="mt-6 inline-block underline">My invitations</Link>
      </main>
    );
  }

  return (
    <InvitationExperience
      template={template}
      content={invitation.content}
      mode="preview"
      topBar={
        <div className="sticky top-0 z-50 flex h-12 items-center justify-between gap-2 border-b border-[#DCC9B8] bg-[#F2E7DC]/95 px-3 text-[#2B2628] backdrop-blur sm:px-5">
          <Link href="/dashboard" className="font-sans text-[10px] uppercase tracking-[0.18em]">
            ← Dashboard
          </Link>
          <p className="font-sans text-[9px] uppercase tracking-[0.2em] text-[#75676A] sm:text-[10px]">
            <span className="rounded-full bg-[#CDBFD8] px-2 py-0.5 text-[#2B2628]">Private preview</span>
          </p>
          <Link
            href={`/create?invitation=${invitation.id}`}
            className="bg-[#2B2628] px-3 py-2 font-sans text-[9px] uppercase tracking-[0.18em] text-[#F2E7DC] sm:text-[10px]"
          >
            Edit
          </Link>
        </div>
      }
    />
  );
}

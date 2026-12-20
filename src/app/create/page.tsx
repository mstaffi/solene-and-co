import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { AuthPanel } from "@/components/account/AuthPanel";
import { InvitationEditor } from "@/components/create/InvitationEditor";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { getCurrentUser } from "@/lib/auth";
import { getOwnedInvitation } from "@/lib/invitations";
import { isSiteOwner } from "@/lib/owner";
import { DEFAULT_TEMPLATE_ID, DESIGN_COOKIE, getTemplate } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Create your invitation · Solène Digital Studio",
};

export default function CreatePage({ searchParams }: PageProps<"/create">) {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-5 sm:py-14">
        <Suspense fallback={<p className="font-serif text-lg text-stone">Preparing your design…</p>}>
          <CreateFlow searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function CreateFlow({ searchParams }: Pick<PageProps<"/create">, "searchParams">) {
  const params = await searchParams;
  const requestedTemplate = typeof params.template === "string" ? params.template : undefined;
  const invitationId = typeof params.invitation === "string" ? params.invitation : undefined;
  const store = await cookies();
  const user = await getCurrentUser();

  const template =
    getTemplate(requestedTemplate) ??
    getTemplate(store.get(DESIGN_COOKIE)?.value) ??
    getTemplate(DEFAULT_TEMPLATE_ID)!;

  if (!user) {
    const next = `/create?template=${template.id}`;
    return (
      <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="font-sans text-[10px] uppercase tracking-[0.36em] text-terracotta-deep">Your account</p>
          <h1 className="mt-4 font-display text-4xl sm:text-5xl">Your design is saved.</h1>
          <p className="mt-4 font-serif text-xl text-stone">
            Create an account or sign in to personalize <strong className="font-medium text-charcoal">{template.name}</strong>.
            Your invitation, guest list, and replies stay private to your account.
          </p>
          <div className="mt-8 grid grid-cols-[120px_1fr] items-center gap-5 border border-line bg-ivory p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={template.cover} alt="" className="aspect-[3/4] w-full object-cover" />
            <div>
              <p className="font-display text-2xl">{template.name}</p>
              <p className="mt-1 font-serif text-stone">{template.description}</p>
              <div className="mt-3 flex flex-wrap gap-4 font-sans text-[10px] uppercase tracking-[0.18em]">
                <Link href={`/templates/${template.id}/demo`} className="underline underline-offset-4">View demo</Link>
                <Link href="/templates" className="text-stone underline underline-offset-4">Change design</Link>
              </div>
            </div>
          </div>
        </div>
        <AuthPanel next={next} />
      </div>
    );
  }

  const existing = invitationId ? await getOwnedInvitation(invitationId, user.id) : null;
  if (invitationId && !existing) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <h1 className="font-display text-4xl">Invitation not found</h1>
        <p className="mt-4 font-serif text-lg text-stone">It may belong to a different account.</p>
        <Link href="/dashboard" className="mt-8 inline-block bg-charcoal px-6 py-3 font-sans text-[10px] uppercase tracking-[0.22em] text-cream">
          My invitations
        </Link>
      </div>
    );
  }

  const activeTemplate = getTemplate(existing?.templateId) ?? template;
  const content = existing?.content ?? template.sample;

  return (
    <div>
      <p className="font-sans text-[10px] uppercase tracking-[0.36em] text-terracotta-deep">
        {existing?.status === "published" ? "Editing a live invitation" : existing ? "Editing your draft" : "New invitation"}
      </p>
      <h1 className="mt-3 font-display text-4xl sm:text-5xl">
        {existing ? "Edit your invitation" : `Make ${activeTemplate.name} yours`}
      </h1>
      <p className="mt-3 max-w-2xl font-serif text-xl text-stone">
        {existing
          ? "Changes appear in the preview as you type. Saved changes to a live invitation go live immediately."
          : "We filled in sample details so you can see the design. Replace them with yours. The preview updates as you type."}
      </p>
      <div className="mt-10">
        <InvitationEditor
          initialTemplateId={activeTemplate.id}
          initialContent={content}
          invitationId={existing?.id}
          status={existing?.status}
          paid={Boolean(existing?.plan)}
          ownerAccess={isSiteOwner(user.email)}
          slug={existing?.slug}
        />
      </div>
    </div>
  );
}

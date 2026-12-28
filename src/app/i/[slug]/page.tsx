import { Suspense, cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitationExperience } from "@/components/invitation/InvitationExperience";
import { PrivateInvitation } from "@/components/invitation/PrivateInvitation";
import { getGuestByInvite, getPublishedInvitation as loadPublished } from "@/lib/invitations";
import { normalizeInviteCode } from "@/lib/invite";
import { EVENT_TYPES, displayNames } from "@/lib/options";
import { getTemplate } from "@/lib/templates";

const getPublishedInvitation = cache(loadPublished);

function inviteFrom(searchParams: { invite?: string | string[] }) {
  const value = searchParams.invite;
  return normalizeInviteCode(Array.isArray(value) ? value[0] : value);
}

async function viewerAccess(slug: string, inviteCode: string) {
  const invitation = await getPublishedInvitation(slug);
  const template = getTemplate(invitation?.templateId);
  if (!invitation || !template) return null;
  const guest = inviteCode ? await getGuestByInvite(invitation.id, inviteCode) : null;
  return { invitation, template, guest };
}

export async function generateMetadata({ params, searchParams }: PageProps<"/i/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const inviteCode = inviteFrom(await searchParams);
  const access = await viewerAccess(slug, inviteCode);
  if (!access) return { title: "Invitation · Solène Digital Studio", robots: { index: false } };
  if (!access.guest) {
    return { title: "Private invitation · Solène Digital Studio", robots: { index: false, follow: false } };
  }

  const { invitation, template } = access;
  const { content } = invitation;
  const names = displayNames(content.couple, true);
  const date = new Intl.DateTimeFormat("en-CA", { dateStyle: "long" }).format(new Date(`${content.eventDate}T12:00:00`));
  const title = `${names} · ${EVENT_TYPES[content.eventType].label}`;
  const description = `You're invited: ${date} at ${content.venue.name}${content.venue.city ? `, ${content.venue.city}` : ""}. Tap to open your invitation.`;
  const image = content.heroImage || content.photos[0] || template.cover;

  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/i/${invitation.slug}?invite=${access.guest.inviteCode}`,
      siteName: "Solène Digital Studio",
      images: [{ url: image, alt: names }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default function PublicInvitationPage({ params, searchParams }: PageProps<"/i/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-cream" />}>
      <PublishedInvitation params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function PublishedInvitation({
  params,
  searchParams,
}: Pick<PageProps<"/i/[slug]">, "params" | "searchParams">) {
  const { slug } = await params;
  const inviteCode = inviteFrom(await searchParams);
  const access = await viewerAccess(slug, inviteCode);
  if (!access) notFound();
  if (!access.guest) return <PrivateInvitation />;

  return (
    <InvitationExperience
      template={access.template}
      content={access.invitation.content}
      mode="live"
      slug={access.invitation.slug}
      invite={{ code: access.guest.inviteCode, name: access.guest.name, partySize: access.guest.partySize }}
    />
  );
}

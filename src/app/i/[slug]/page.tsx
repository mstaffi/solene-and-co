import { Suspense, cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitationExperience } from "@/components/invitation/InvitationExperience";
import { getPublishedInvitation as loadPublished } from "@/lib/invitations";
import { EVENT_TYPES, displayNames } from "@/lib/options";
import { getTemplate } from "@/lib/templates";

const getPublishedInvitation = cache(loadPublished);

export async function generateMetadata({ params }: PageProps<"/i/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const invitation = await getPublishedInvitation(slug);
  const template = getTemplate(invitation?.templateId);
  if (!invitation || !template) return { title: "Invitation · Solène Digital Studio", robots: { index: false } };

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
      url: `/i/${invitation.slug}`,
      siteName: "Solène Digital Studio",
      images: [{ url: image, alt: names }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default function PublicInvitationPage({ params }: PageProps<"/i/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-cream" />}>
      <PublishedInvitation params={params} />
    </Suspense>
  );
}

async function PublishedInvitation({ params }: Pick<PageProps<"/i/[slug]">, "params">) {
  const { slug } = await params;
  const invitation = await getPublishedInvitation(slug);
  const template = getTemplate(invitation?.templateId);
  if (!invitation || !template) notFound();
  return (
    <InvitationExperience
      template={template}
      content={invitation.content}
      mode="live"
      slug={invitation.slug}
    />
  );
}

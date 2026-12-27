import { Suspense } from "react";
import Link from "next/link";
import { AuthPanel } from "@/components/account/AuthPanel";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { publishAction } from "@/app/dashboard/actions";
import { getCurrentUser } from "@/lib/auth";
import { getOwnedInvitation } from "@/lib/invitations";
import { isSiteOwner } from "@/lib/owner";
import { displayNames } from "@/lib/options";
import { paypalEnabled } from "@/lib/paypal";
import { stripeEnabled } from "@/lib/stripe";
import { PLANS, getTemplate } from "@/lib/templates";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { startCheckoutAction } from "../actions";

export default function CheckoutPage({ params, searchParams }: PageProps<"/checkout/[id]">) {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-5">
        <Suspense fallback={<p className="font-serif text-lg text-stone">Loading checkout…</p>}>
          <Checkout params={params} searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

const NOTICES: Record<string, string> = {
  canceled: "Payment was cancelled. You have not been charged. Choose a plan whenever you are ready.",
  stripe: "We could not reach our payment provider. You have not been charged. Please try again in a moment.",
  paypal: "We could not reach PayPal. You have not been charged. Please try again in a moment.",
  unavailable: "Online payments are not available yet. Please contact Solène Digital Studio to complete your order.",
};

async function Checkout({ params, searchParams }: PageProps<"/checkout/[id]">) {
  const { id } = await params;
  const query = await searchParams;
  const noticeKey = query.canceled ? "canceled" : typeof query.error === "string" ? query.error : "";
  const notice = NOTICES[noticeKey];
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="mx-auto max-w-md">
        <h1 className="mb-6 text-center font-display text-4xl">Sign in to continue</h1>
        <AuthPanel next={`/checkout/${id}`} defaultTab="signin" />
      </div>
    );
  }

  const invitation = await getOwnedInvitation(id, user.id);
  const template = getTemplate(invitation?.templateId);
  if (!invitation || !template) {
    return (
      <div className="py-16 text-center">
        <h1 className="font-display text-4xl">Invitation not found</h1>
        <Link href="/dashboard" className="mt-6 inline-block underline">My invitations</Link>
      </div>
    );
  }

  if (!invitation.plan && isSiteOwner(user.email)) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <h1 className="font-display text-4xl">Studio owner access</h1>
        <p className="mt-3 font-serif text-lg text-stone">
          You can publish this invitation without checkout, then send the guest link.
        </p>
        <form action={publishAction} className="mt-8">
          <input type="hidden" name="invitationId" value={invitation.id} />
          <SubmitButton pending="Publishing…" className="bg-charcoal px-6 py-3 font-sans text-[10px] uppercase tracking-[0.22em] text-cream">
            Publish invitation
          </SubmitButton>
        </form>
      </div>
    );
  }

  if (invitation.plan) {
    return (
      <div className="py-16 text-center">
        <h1 className="font-display text-4xl">Already paid</h1>
        <p className="mt-3 font-serif text-lg text-stone">
          This invitation is on the {PLANS[invitation.plan].name} plan
          {invitation.status === "published" ? " and is live." : ". You can publish it from your dashboard."}
        </p>
        <Link href="/dashboard" className="mt-6 inline-block bg-charcoal px-6 py-3 font-sans text-[10px] uppercase tracking-[0.22em] text-cream">
          My invitations
        </Link>
      </div>
    );
  }

  const { content } = invitation;

  return (
    <div>
      <p className="font-sans text-[10px] uppercase tracking-[0.36em] text-terracotta-deep">Checkout</p>
      <h1 className="mt-3 font-display text-4xl sm:text-5xl">Choose your plan</h1>
      {notice && (
        <p role="status" className="mt-6 border border-rose bg-rose/20 px-4 py-3 font-serif text-lg">
          {notice}
        </p>
      )}
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_340px]">
        <form action={startCheckoutAction} className="space-y-4">
          <input type="hidden" name="invitationId" value={invitation.id} />
          {(Object.keys(PLANS) as (keyof typeof PLANS)[]).map((plan) => (
            <label
              key={plan}
              className="flex cursor-pointer items-start gap-4 border border-line bg-ivory p-5 has-[:checked]:border-charcoal has-[:checked]:ring-1 has-[:checked]:ring-charcoal"
            >
              <input type="radio" name="plan" value={plan} defaultChecked={plan === "signature"} className="mt-2 accent-charcoal" />
              <span className="flex-1">
                <span className="flex items-baseline justify-between gap-4">
                  <span className="font-display text-2xl">{PLANS[plan].name}</span>
                  <span className="font-display text-2xl">{PLANS[plan].label} <span className="font-sans text-[10px] tracking-[0.18em] text-stone">CAD</span></span>
                </span>
                <span className="mt-1 block font-serif text-lg text-stone">{PLANS[plan].summary}</span>
                {plan === "essential" && content.rsvpEnabled && (
                  <span className="mt-2 block font-sans text-xs text-rose-deep">The RSVP form is turned off on Essential.</span>
                )}
              </span>
            </label>
          ))}
          {paypalEnabled() ? (
            <p className="font-serif text-stone">
              Prices are in Canadian dollars. You will review the total on PayPal before paying, and you can publish
              as soon as payment is confirmed.
            </p>
          ) : stripeEnabled() ? (
            <p className="font-serif text-stone">
              Prices are in Canadian dollars. You will review the total on Stripe&apos;s secure page before paying, and
              you can publish as soon as payment is confirmed.
            </p>
          ) : null}
          {paypalEnabled() ? (
            <SubmitButton pending="Opening PayPal…">Pay with PayPal</SubmitButton>
          ) : stripeEnabled() ? (
            <SubmitButton pending="Opening secure checkout…">Pay securely with Stripe</SubmitButton>
          ) : (
            <p className="border border-dashed border-terracotta-deep bg-terracotta/10 px-4 py-3 font-sans text-sm text-terracotta-deep">
              Online payments are not configured yet, so checkout is unavailable.
            </p>
          )}
        </form>

        <aside className="border border-line bg-ivory p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={content.heroImage || template.cover} alt="" className="aspect-[4/3] w-full object-cover" />
          <p className="mt-4 font-sans text-[10px] uppercase tracking-[0.22em] text-stone">{template.name}</p>
          <p className="mt-1 font-display text-2xl">{displayNames(content.couple)}</p>
          <p className="mt-1 font-serif text-stone">{content.eventDate} · {content.venue.name}</p>
          <div className="mt-4 flex gap-4 font-sans text-[10px] uppercase tracking-[0.18em]">
            <Link href={`/create?invitation=${invitation.id}`} className="underline underline-offset-4">Edit details</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

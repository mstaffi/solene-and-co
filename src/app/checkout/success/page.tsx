import { Suspense } from "react";
import Link from "next/link";
import { publishAction } from "@/app/dashboard/actions";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { AutoRefresh } from "@/components/ui/AutoRefresh";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { getCurrentUser } from "@/lib/auth";
import { findOrder, getOwnedInvitation } from "@/lib/invitations";
import { PLANS } from "@/lib/templates";

export default function CheckoutResultPage({ searchParams }: PageProps<"/checkout/success">) {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-lg px-5 py-20 text-center">
        <Suspense fallback={<p className="font-serif text-lg text-stone">Checking your payment…</p>}>
          <Result searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

const button = "bg-charcoal px-6 py-3 font-sans text-[10px] uppercase tracking-[0.22em] text-cream";
const outline = "border border-charcoal px-6 py-3 font-sans text-[10px] uppercase tracking-[0.22em]";

async function Result({ searchParams }: Pick<PageProps<"/checkout/success">, "searchParams">) {
  const query = await searchParams;
  const sessionId = typeof query.session_id === "string" ? query.session_id : "";
  const user = await getCurrentUser();
  const order = user && sessionId ? await findOrder({ stripeSessionId: sessionId, userId: user.id }) : null;

  if (!user || !order) {
    return (
      <div>
        <h1 className="font-display text-4xl">We couldn&apos;t find that payment</h1>
        <p className="mt-4 font-serif text-lg text-stone">
          Sign in with the account you paid from. Paid invitations always appear in your dashboard.
        </p>
        <Link href="/dashboard" className={`mt-8 inline-block ${button}`}>My invitations</Link>
      </div>
    );
  }

  const invitation = await getOwnedInvitation(order.invitationId, user.id);

  if (order.status === "paid" && invitation) {
    const live = invitation.status === "published";
    return (
      <div>
        <p className="font-sans text-[10px] uppercase tracking-[0.36em] text-terracotta-deep">Payment confirmed</p>
        <h1 className="mt-3 font-display text-5xl">Thank you.</h1>
        <p className="mt-4 font-serif text-xl text-stone">
          Your {PLANS[order.plan].name} plan is active. {live ? "Your invitation is live." : "Publish whenever you are ready. You can keep editing afterwards."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {live ? (
            <Link href={`/dashboard/${invitation.id}/preview`} className={button}>View invitation</Link>
          ) : (
            <form action={publishAction}>
              <input type="hidden" name="invitationId" value={invitation.id} />
              <SubmitButton pending="Publishing…" className={button}>Publish now</SubmitButton>
            </form>
          )}
          <Link href={`/dashboard/${invitation.id}/preview`} className={outline}>Preview</Link>
          <Link href="/dashboard" className={outline}>My invitations</Link>
        </div>
      </div>
    );
  }

  if (order.status === "failed" || order.status === "expired") {
    return (
      <div>
        <h1 className="font-display text-4xl">Payment not completed</h1>
        <p className="mt-4 font-serif text-lg text-stone">
          {order.status === "failed" ? "Your bank declined the payment." : "The checkout session expired."} You have not been charged.
        </p>
        <Link href={`/checkout/${order.invitationId}`} className={`mt-8 inline-block ${button}`}>Try again</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-line border-t-charcoal" aria-hidden />
      <h1 className="mt-6 font-display text-4xl">Confirming your payment…</h1>
      <p className="mt-4 font-serif text-lg text-stone">
        We unlock your invitation as soon as Stripe confirms the payment. This usually takes a few seconds.
      </p>
      <AutoRefresh
        fallback={
          <p className="mt-6 font-serif text-lg">
            This is taking longer than usual. You won&apos;t be charged twice.{" "}
            <Link href="/dashboard" className="underline underline-offset-4">Check your dashboard</Link> in a minute.
          </p>
        }
      />
    </div>
  );
}

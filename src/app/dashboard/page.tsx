import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { signOutAction } from "@/app/account/actions";
import { AuthPanel } from "@/components/account/AuthPanel";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { getCurrentUser } from "@/lib/auth";
import { listInvitationsForOwner, listOrdersForOwner } from "@/lib/invitations";
import { isSiteOwner } from "@/lib/owner";
import { EVENT_TYPES, displayNames } from "@/lib/options";
import { PLANS, getTemplate } from "@/lib/templates";
import { publishAction, unpublishAction } from "./actions";

export const metadata: Metadata = {
  title: "My invitations · Solène Digital Studio",
  robots: { index: false },
};

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-5">
        <Suspense fallback={<p className="font-serif text-lg text-stone">Loading your invitations…</p>}>
          <Dashboard searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

const action = "font-sans text-[10px] uppercase tracking-[0.18em] underline underline-offset-4";
const dateFormat = new Intl.DateTimeFormat("en-CA", { dateStyle: "medium" });

function formatDate(value: string) {
  const date = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  return Number.isNaN(date.getTime()) ? value : dateFormat.format(date);
}

async function Dashboard({ searchParams }: Pick<PageProps<"/dashboard">, "searchParams">) {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="mx-auto max-w-md">
        <h1 className="text-center font-display text-4xl">My invitations</h1>
        <p className="mb-8 mt-3 text-center font-serif text-lg text-stone">Sign in to edit invitations and see replies.</p>
        <AuthPanel next="/dashboard" defaultTab="signin" />
      </div>
    );
  }

  const query = await searchParams;
  const published = typeof query.published === "string" ? query.published : "";
  const ownerAccess = isSiteOwner(user.email);
  const [invitations, orders] = await Promise.all([listInvitationsForOwner(user.id), listOrdersForOwner(user.id)]);
  const paidOrders = orders.filter((order) => order.status === "paid");

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-sans text-[10px] uppercase tracking-[0.36em] text-terracotta-deep">Welcome, {user.name}</p>
          <h1 className="mt-3 font-display text-5xl">My invitations</h1>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/templates" className="bg-charcoal px-5 py-3 font-sans text-[10px] uppercase tracking-[0.22em] text-cream">
            Create invitation
          </Link>
          <Link href="/dashboard/settings" className="font-sans text-[10px] uppercase tracking-[0.2em] text-stone underline underline-offset-4">
            Account settings
          </Link>
          <form action={signOutAction}>
            <button type="submit" className="font-sans text-[10px] uppercase tracking-[0.2em] text-stone underline underline-offset-4">
              Sign out
            </button>
          </form>
        </div>
      </div>

      {published && (
        <div role="status" className="mt-8 border border-lavender bg-lavender/30 px-5 py-4 font-serif text-lg">
          Your invitation is live at{" "}
          <Link href={`/i/${published}`} className="underline underline-offset-4">/i/{published}</Link>. Share the link or
          its QR code from the Guests page.
        </div>
      )}

      {invitations.length === 0 ? (
        <div className="mt-12 border border-dashed border-line px-6 py-16 text-center">
          <p className="font-display text-3xl">No invitations yet</p>
          <p className="mt-3 font-serif text-lg text-stone">Choose a design to begin.</p>
          <Link href="/templates" className="mt-6 inline-block underline underline-offset-4">Browse templates</Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {invitations.map((invitation) => {
            const template = getTemplate(invitation.templateId);
            const live = invitation.status === "published";
            const paid = Boolean(invitation.plan);
            const badge = live
              ? `Live · ${PLANS[invitation.plan ?? "essential"].name}`
              : paid
                ? `Paid · ${PLANS[invitation.plan!].name}`
                : "Draft";
            return (
              <article key={invitation.id} className="flex flex-col border border-line bg-ivory">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={invitation.content.heroImage || template?.cover} alt="" className="aspect-[4/3] w-full object-cover" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-stone">
                      {template?.name} · {EVENT_TYPES[invitation.content.eventType].label}
                    </p>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 font-sans text-[9px] uppercase tracking-[0.18em] ${live ? "bg-charcoal text-cream" : paid ? "bg-lavender text-charcoal" : "bg-rose/40 text-charcoal"}`}>
                      {badge}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl">{displayNames(invitation.content.couple, true)}</h2>
                  <p className="font-serif text-stone">
                    {formatDate(invitation.content.eventDate)} · {invitation.content.venue.name}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                    <Link href={`/create?invitation=${invitation.id}`} className={action}>Edit</Link>
                    <Link href={`/dashboard/${invitation.id}/preview`} className={action}>Preview</Link>
                    <Link href={`/dashboard/${invitation.id}/guests`} className={action}>Guests &amp; RSVPs</Link>
                    {live && <Link href={`/i/${invitation.slug}`} className={action}>View live</Link>}
                  </div>
                  <div className="mt-auto pt-5">
                    {!paid && !ownerAccess && (
                      <Link href={`/checkout/${invitation.id}`} className="block bg-charcoal px-4 py-3 text-center font-sans text-[10px] uppercase tracking-[0.22em] text-cream">
                        Checkout to publish · from $39
                      </Link>
                    )}
                    {(paid || ownerAccess) && !live && (
                      <form action={publishAction}>
                        <input type="hidden" name="invitationId" value={invitation.id} />
                        <SubmitButton pending="Publishing…" className="w-full bg-charcoal px-4 py-3 font-sans text-[10px] uppercase tracking-[0.22em] text-cream disabled:opacity-60">
                          Publish invitation
                        </SubmitButton>
                      </form>
                    )}
                    {live && (
                      <form action={unpublishAction}>
                        <input type="hidden" name="invitationId" value={invitation.id} />
                        <SubmitButton pending="Unpublishing…" className="w-full border border-line px-4 py-3 font-sans text-[10px] uppercase tracking-[0.22em] text-stone disabled:opacity-60">
                          Unpublish (hide link)
                        </SubmitButton>
                      </form>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {paidOrders.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-3xl">Purchases</h2>
          <div className="mt-4 overflow-x-auto border border-line bg-ivory">
            <table className="w-full min-w-[520px] text-left font-sans text-sm">
              <thead className="border-b border-line text-[10px] uppercase tracking-[0.16em] text-stone">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Invitation</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Amount</th>
                </tr>
              </thead>
              <tbody>
                {paidOrders.map((order) => {
                  const invitation = invitations.find((item) => item.id === order.invitationId);
                  return (
                    <tr key={order.id} className="border-b border-line/60 last:border-0">
                      <td className="px-4 py-3">{formatDate(order.paidAt ?? order.createdAt)}</td>
                      <td className="px-4 py-3">{invitation ? displayNames(invitation.content.couple, true) : "Untitled"}</td>
                      <td className="px-4 py-3">{PLANS[order.plan].name}</td>
                      <td className="px-4 py-3">${(order.amountCents / 100).toFixed(2)} {order.currency.toUpperCase()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { removeGuestAction } from "@/app/dashboard/actions";
import { AddGuestForm } from "@/components/dashboard/AddGuestForm";
import { CopyGuestLink } from "@/components/dashboard/CopyGuestLink";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { getCurrentUser } from "@/lib/auth";
import { getOwnedInvitation, listGuests, listRsvps } from "@/lib/invitations";
import { guestInvitePath } from "@/lib/invite";
import { MEALS, displayNames } from "@/lib/options";
import type { Rsvp } from "@/lib/types";

export const metadata: Metadata = {
  title: "Guests & RSVPs · Solène Digital Studio",
  robots: { index: false },
};

export default function GuestsPage({ params }: PageProps<"/dashboard/[id]/guests">) {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-5">
        <Suspense fallback={<p className="font-serif text-lg text-stone">Loading guests…</p>}>
          <Guests params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="border border-line bg-ivory px-5 py-5">
      <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-stone">{label}</p>
      <p className="mt-2 font-display text-4xl">{value}</p>
      {hint && <p className="mt-1 font-sans text-xs text-stone">{hint}</p>}
    </div>
  );
}

function normalizeName(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

const mealLabel = (meal: Rsvp["meal"]) => MEALS.find((item) => item.value === meal)?.label ?? "None";
const dateFormat = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric" });

async function Guests({ params }: Pick<PageProps<"/dashboard/[id]/guests">, "params">) {
  const { id } = await params;
  const user = await getCurrentUser();
  const invitation = user ? await getOwnedInvitation(id, user.id) : null;
  if (!invitation) {
    return (
      <div className="py-16 text-center">
        <h1 className="font-display text-4xl">Guest list unavailable</h1>
        <p className="mt-3 font-serif text-lg text-stone">Sign in with the account that owns this invitation.</p>
        <Link href="/dashboard" className="mt-6 inline-block underline">My invitations</Link>
      </div>
    );
  }

  const [rsvps, guests] = await Promise.all([listRsvps(invitation.id), listGuests(invitation.id)]);
  const attending = rsvps.filter((item) => item.attending === "yes");
  const declined = rsvps.filter((item) => item.attending === "no");
  const latestByName = new Map<string, Rsvp>();
  for (const rsvp of [...rsvps].reverse()) latestByName.set(normalizeName(rsvp.guestName), rsvp);
  const pending = guests.filter((guest) => !latestByName.has(normalizeName(guest.name)));
  const meals = attending.reduce<Record<string, number>>((totals, item) => {
    if (item.meal) totals[mealLabel(item.meal)] = (totals[mealLabel(item.meal)] ?? 0) + item.guestsCount;
    return totals;
  }, {});
  const dietary = attending.filter((item) => item.dietary);
  const live = invitation.status === "published";

  return (
    <div>
      <Link href="/dashboard" className="font-sans text-[10px] uppercase tracking-[0.2em] text-stone">← My invitations</Link>
      <h1 className="mt-4 font-display text-4xl sm:text-5xl">{displayNames(invitation.content.couple, true)} · Guests</h1>

      {!invitation.content.rsvpEnabled && (
        <p className="mt-6 bg-rose/20 px-4 py-3 font-serif text-lg">
          RSVP is turned off for this invitation{invitation.plan === "essential" ? " (Essential plan)" : ""}. You can still
          keep your guest list here.
        </p>
      )}
      {!live && (
        <p className="mt-6 bg-lavender/30 px-4 py-3 font-serif text-lg">
          This invitation is not published yet, so guests cannot reply until it is.
        </p>
      )}

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Responses" value={rsvps.length} />
        <Stat label="Attending" value={attending.reduce((sum, item) => sum + item.guestsCount, 0)} hint={`${attending.length} replies`} />
        <Stat label="Declined" value={declined.length} />
        <Stat label="Pending" value={pending.length} hint={guests.length ? `of ${guests.length} invited` : "Add guests below"} />
      </div>

      {(Object.keys(meals).length > 0 || dietary.length > 0) && (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {Object.keys(meals).length > 0 && (
            <div className="border border-line bg-ivory px-5 py-4">
              <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-stone">Meals</p>
              <p className="mt-2 font-serif text-lg">{Object.entries(meals).map(([meal, count]) => `${count} ${meal}`).join(" · ")}</p>
            </div>
          )}
          {dietary.length > 0 && (
            <div className="border border-line bg-ivory px-5 py-4">
              <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-stone">Dietary requirements</p>
              <ul className="mt-2 space-y-1 font-serif text-lg">
                {dietary.map((item) => (
                  <li key={item.id}>
                    <strong className="font-medium">{item.guestName}:</strong> {item.dietary}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <section className="mt-12">
        <h2 className="font-display text-3xl">Responses</h2>
        {rsvps.length === 0 ? (
          <p className="mt-4 font-serif text-lg text-stone">No replies yet. Share your link to start receiving them.</p>
        ) : (
          <div className="mt-6 overflow-x-auto border border-line bg-ivory">
            <table className="w-full min-w-[760px] text-left font-sans text-sm">
              <thead className="border-b border-line text-[10px] uppercase tracking-[0.16em] text-stone">
                <tr>
                  <th className="px-4 py-3">Guest</th>
                  <th className="px-4 py-3">Reply</th>
                  <th className="px-4 py-3">Party</th>
                  <th className="px-4 py-3">Meal</th>
                  <th className="px-4 py-3">Dietary</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">Received</th>
                </tr>
              </thead>
              <tbody>
                {rsvps.map((rsvp) => (
                  <tr key={rsvp.id} className="border-b border-line/60 align-top last:border-0">
                    <td className="px-4 py-3">{rsvp.guestName}</td>
                    <td className="px-4 py-3">{rsvp.attending === "yes" ? "Attending" : rsvp.attending === "no" ? "Declined" : "Undecided"}</td>
                    <td className="px-4 py-3">{rsvp.attending === "yes" ? rsvp.guestsCount : "0"}</td>
                    <td className="px-4 py-3">{mealLabel(rsvp.meal)}</td>
                    <td className="px-4 py-3">{rsvp.dietary || "None"}</td>
                    <td className="px-4 py-3 font-serif text-base text-stone">{rsvp.message || "None"}</td>
                    <td className="px-4 py-3 text-stone">{dateFormat.format(new Date(rsvp.createdAt))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-14">
        <h2 className="font-display text-3xl">Guest list</h2>
        <p className="mt-2 font-serif text-lg text-stone">
          Add each person you are inviting, then send them their private link. Only that link can open the invitation and
          send a reply. Anyone on the list who has not replied counts as pending.
        </p>
        <div className="mt-6 border border-line bg-ivory p-5">
          <AddGuestForm invitationId={invitation.id} />
        </div>
        {guests.length === 0 && (
          <p className="mt-4 font-serif text-lg text-stone">
            No guests yet. Add a guest above, and their private link will appear under their name.
          </p>
        )}
        {guests.length > 0 && (
          <ul className="mt-4 divide-y divide-line border border-line bg-ivory">
            {guests.map((guest) => {
              const reply = latestByName.get(normalizeName(guest.name));
              const status = !reply ? "Pending" : reply.attending === "yes" ? "Attending" : "Declined";
              return (
                <li key={guest.id} className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-lg">{guest.name}</p>
                    <p className="font-sans text-xs text-stone">
                      {[guest.email, `party of ${guest.partySize}`].filter(Boolean).join(" · ")}
                    </p>
                    {guest.inviteCode && <CopyGuestLink path={guestInvitePath(invitation.slug, guest.inviteCode)} />}
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`rounded-full px-2.5 py-0.5 font-sans text-[9px] uppercase tracking-[0.18em] ${status === "Pending" ? "bg-rose/30" : status === "Attending" ? "bg-lavender" : "bg-line/50"}`}>
                      {status}
                    </span>
                    <form action={removeGuestAction}>
                      <input type="hidden" name="invitationId" value={invitation.id} />
                      <input type="hidden" name="guestId" value={guest.id} />
                      <button type="submit" className="font-sans text-[10px] uppercase tracking-[0.16em] text-rose-deep underline underline-offset-4">
                        Remove
                      </button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {live && (
        <section className="mt-14 border border-line bg-ivory px-6 py-10 text-center">
          <h2 className="font-display text-3xl">Private links</h2>
          <p className="mx-auto mt-3 max-w-xl font-serif text-lg text-stone">
            Each guest’s link appears under their name in the list above. Copy that link and send it to them. The old
            invitation address shows a private notice and does not open the invitation.
          </p>
        </section>
      )}
    </div>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { recordReminderOptOut, reminderTokenMatches } from "@/lib/reminders";
import { isEmail, normalizeEmail } from "@/lib/reminder-schedule";

export const metadata: Metadata = {
  title: "Reminders stopped · Solène Digital Studio",
  robots: { index: false },
};

export default function StopRemindersPage({ searchParams }: PageProps<"/reminders/stop">) {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-lg px-5 py-20 text-center">
        <Suspense fallback={<p className="font-serif text-lg text-stone">Updating your reminders…</p>}>
          <StopResult searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function StopResult({ searchParams }: Pick<PageProps<"/reminders/stop">, "searchParams">) {
  const query = await searchParams;
  const invitationId = typeof query.invitation === "string" ? query.invitation : "";
  const email = typeof query.email === "string" ? normalizeEmail(query.email) : "";
  const token = typeof query.token === "string" ? query.token : "";

  if (!invitationId || !isEmail(email) || !reminderTokenMatches(invitationId, email, token)) {
    return (
      <div>
        <h1 className="font-display text-4xl">This reminder link is not valid</h1>
        <p className="mt-4 font-serif text-lg text-stone">Open the link from the reminder email to stop further notes.</p>
      </div>
    );
  }

  let stopped = false;
  let failed = false;
  try {
    stopped = await recordReminderOptOut(invitationId, email);
  } catch {
    failed = true;
  }

  if (failed) {
    return (
      <div>
        <h1 className="font-display text-4xl">We could not update this just now</h1>
        <p className="mt-4 font-serif text-lg text-stone">Please open the link again in a moment.</p>
      </div>
    );
  }

  if (!stopped) {
    return (
      <div>
        <h1 className="font-display text-4xl">This reminder link is not valid</h1>
        <p className="mt-4 font-serif text-lg text-stone">The invitation for this reminder could not be found.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-4xl">Reminders stopped</h1>
      <p className="mt-4 font-serif text-lg text-stone">
        We will not send further reminders for this invitation to {email}.
      </p>
    </div>
  );
}

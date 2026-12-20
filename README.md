# Solène Digital Studio

Digital invitation marketplace: a template gallery with live demos, an account-based creation flow, checkout, published invitations with RSVP, and a host guest list.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Routes

| Route | What it is |
| --- | --- |
| `/templates` | Gallery with Solène Royal and Solène Classics tabs |
| `/templates/{id}/demo` | Live demo with sample data only; RSVPs are never saved |
| `/use/{id}` | "Use this design": remembers the template and opens the creation flow |
| `/create` | Sign up or sign in, edit details, upload photos, live preview |
| `/checkout/{invitationId}` | Choose Essential / Signature / Bespoke and pay |
| `/dashboard` | The customer's invitations |
| `/dashboard/{id}/guests` | RSVP list and meal totals (owner only) |
| `/i/{slug}` | Published invitation guests receive |

## Payments

Set `STRIPE_SECRET_KEY` to use Stripe Checkout (CAD). Without it, checkout is unavailable for customers. Set `OWNER_EMAILS` to the studio owner's sign-in email, or several emails separated by commas. Those accounts can publish an invitation without paying, then share `/i/{slug}` with guests. Optionally set `NEXT_PUBLIC_SITE_URL` for return URLs.

## Data (Supabase)

1. Create a Supabase project and run `supabase/schema.sql` in its SQL editor. This creates the tables and a private `media` storage bucket. If the project already exists, also run each file in `supabase/migrations/` that has not been applied yet, including `005_reminders.sql`.
2. Copy `.env.example` to `.env.local` and fill in `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (the `sb_secret_...` key).

## Guest reminders

Guests who reply yes can leave an email and ask for a reminder a week before the event and again the day before. A guest-list email is reminded on the same schedule unless that guest declined. Each reminder includes a link to stop further notes.

Set `RESEND_API_KEY`, `RESEND_FROM`, and `CRON_SECRET`. `RESEND_FROM` must use a domain verified in Resend. Vercel Cron calls `/api/reminders` once a day at 13:00 UTC and sends `Authorization: Bearer` with `CRON_SECRET`. Until those values and the reminder migration are in place, replies still save, and no reminder email is sent.

Row level security is on for every table with no public policies, so the publishable key can read nothing. The Next.js server uses the secret key and checks ownership before returning invitations, orders, or guest replies.

## Deploy (Vercel)

Import the repo in Vercel and add the same environment variables under Project Settings → Environment Variables, including the reminder variables when you want those emails to send. Photo uploads are capped at 4 MB to stay under Vercel's request size limit.

Template configuration and sample demo content live in `src/lib/templates.ts`.

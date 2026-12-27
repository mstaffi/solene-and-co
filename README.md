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

Set `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET` to take payment with PayPal in Canadian dollars. Set `PAYPAL_ENV=sandbox` for test payments, and `NEXT_PUBLIC_SITE_URL` for the return address. Run `supabase/migrations/005_paypal.sql` on a database created before PayPal. Set `OWNER_EMAILS` to the studio owner's sign-in email, or several emails separated by commas. Those accounts can publish an invitation without paying, then share `/i/{slug}` with guests.

## Data (Supabase)

1. Create a Supabase project and run `supabase/schema.sql` in its SQL editor. This creates the tables and a private `media` storage bucket.
2. Copy `.env.example` to `.env.local` and fill in `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (the `sb_secret_...` key).

Row level security is on for every table with no public policies, so the publishable key can read nothing. The Next.js server uses the secret key and checks ownership before returning invitations, orders, or guest replies.

## Deploy (Vercel)

Import the repo in Vercel and add the same environment variables under Project Settings → Environment Variables. Photo uploads are capped at 4 MB to stay under Vercel's request size limit.

Template configuration and sample demo content live in `src/lib/templates.ts`.

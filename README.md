# Covo

Bulk-buying power for car buyers in Delhi. Users pledge interest in a specific
car (model + variant + city + target month). Once a pool crosses its
threshold, the Covo team negotiates a bulk discount with the dealership and
passes it on to everyone in the pool.

Phase 1: pledge/pool/admin core loop, Delhi-only pilot, email/password auth,
no payments. Transactional emails were deferred (no provider connected yet).

Phase 2: referral links (share a pool, get attribution for who you brought
in), admin analytics (conversion funnel + demand by model/city), and FAQ/trust
content on the landing page. See the design discussion in-session for Phase 3 scope.

## Stack

- Next.js (App Router) + TypeScript + Tailwind v4
- Supabase (Postgres + Auth) via `@supabase/ssr`
- Server Actions for all writes (pledging, admin updates) — no separate API layer

## 1. Create a Supabase project

This repo is fully Supabase-ready but **does not** create or connect to a
project automatically — that's a deliberate choice since you have multiple
Supabase accounts and want to pick the right one first.

When you're ready:

1. Go to [supabase.com](https://supabase.com) and create a new project (pick
   whichever account/org you want this pilot under).
2. When creating the project, make sure **Enable Data API** is ticked —
   `supabase-js` cannot read or write anything without it.
3. In the dashboard, open **SQL Editor**, paste the whole of
   [`supabase/setup.sql`](supabase/setup.sql) and hit **Run**. That one file
   is every migration in `supabase/migrations/` concatenated in order,
   followed by `seed/seed_car_models.sql` (~10 Delhi-market models —
   **prices are placeholders; verify current ex-showroom pricing before
   going live**).

   On an existing database, run only the migrations you haven't applied yet,
   in order. As of this commit that is everything through
   `0011_chat_leads.sql`.

   Regenerate it after changing any migration:
   ```bash
   cat supabase/migrations/*.sql supabase/seed/*.sql > /tmp/x && mv /tmp/x supabase/setup.sql
   ```
4. In **Project Settings → API**, copy the **Project URL** and the **`anon` key**.
   (You do *not* need the `service_role` key — admin access is enforced by the
   `is_admin()` RLS policies in the database, so the app never uses a
   credential that bypasses RLS.)
5. Copy `.env.local.example` to `.env.local` and paste those two values in.
6. **Leave "Confirm email" ON** (Authentication → Providers → Email). The app
   handles it properly: signup shows a "Check your inbox" screen with a resend
   button, and `/auth/confirm` exchanges the link for a session.

   Verification matters here more than on a typical site — the whole model
   depends on being able to reach pledgers once a deal is secured. Unverified
   addresses mean inflated pool counts you can't actually deliver on.

7. **Point the email template at our confirm route.** Authentication → Email
   Templates → *Confirm signup*, change the link to:
   ```html
   <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">
     Confirm your email
   </a>
   ```
   (The default `{{ .ConfirmationURL }}` also works — `/auth/callback` catches
   that style — but the above is the cleaner PKCE path.)

8. **Set URL configuration.** Authentication → URL Configuration → Site URL
   `http://localhost:3000` for local dev, and add both
   `http://localhost:3000/**` and your Vercel domain to *Redirect URLs*.

9. Restart the dev server. Until step 5 is done, pages render but signup/login
   show "The database isn't connected yet" instead of working.

## 2. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without `.env.local`
configured, pages render but show empty states (no cars/pools) — the app
won't error out, it just has nothing to show until Supabase is connected.

## 3. Promote your first admin

There's no self-serve way to become an admin (by design — anyone could
otherwise grant themselves access to every user's contact details). After
signing up through the app once, promote yourself via the Supabase SQL editor:

```sql
update profiles set role = 'admin' where email = 'you@example.com';
```

The admin panel is at `/admin` and only shows up in the header nav for admins.

## 4. Adding more cars

Use `/admin/cars` → **Add car** in the app, or bulk-insert more rows following
the pattern in `supabase/seed/seed_car_models.sql`.

## 5. Covi, the site assistant

The floating chat button is wired to the Claude API (`src/app/api/chat`).
It can explain how pooling works, look up live pools and prices from the
catalogue, and take a visitor's contact details.

To switch it on, set `ANTHROPIC_API_KEY` in `.env.local` (and in Vercel).
**Without the key nothing breaks** — the button falls back to a short panel
of links instead of a chat box that errors on every message.

Two things worth knowing:

- **It never invents numbers.** The system prompt in `src/lib/covi.ts` forbids
  quoting a saving, a discount or a price from memory; prices come from the
  `search_cars` tool, which reads the catalogue. If you change what the
  product actually promises, change that file — it is the single place the
  assistant's claims are defined.
- **Leads land in `chat_leads`** (migration `0011`) and are visible at
  `/admin/leads`, with the conversation that produced each one. Anyone can
  insert a lead; only admins can read them back, so the table can't be used
  to enumerate other people's contact details.

Every message costs tokens. The requests run at low effort with the long
system prompt cached, which keeps a typical exchange cheap, but it is a
metered API — watch usage in the Anthropic console once you share the link.

## 6. Expanding beyond Delhi

The city restriction lives entirely in data, not code: the `cities` table is
seeded with only Delhi (`is_active = true`). To open a new city later:

```sql
insert into cities (name, is_active) values ('Gurgaon', true);
```

The `join_pool` Postgres function checks `cities.is_active` server-side, so
this can't be bypassed by calling the API directly even before you update any
UI copy.

## 7. Deploying to Vercel

The app is deploy-ready: no `vercel.json` or build config is needed, Next.js
is zero-config on Vercel. Nothing here has been pushed or connected yet —
you own the accounts, so these steps are yours to run.

**Before you deploy**, make sure the Supabase steps above are done and the app
works locally. Deploying with no database just ships the "not connected" state.

1. **Push to Git.** Create an empty repo on the GitHub account you want this
   under, then from this folder:
   ```bash
   git init
   git add .
   git commit -m "Covo: Delhi pilot"
   git branch -M main
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```
   `.env.local` is gitignored, so your keys do not get committed.

2. **Import into Vercel.** [vercel.com/new](https://vercel.com/new) → import the
   repo. Framework preset auto-detects as Next.js; leave build settings alone.

3. **Add environment variables** before the first deploy, under
   *Environment Variables*. Add both to **Production, Preview, and Development**:

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | from Supabase → Settings → API |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | from Supabase → Settings → API |
   | `ANTHROPIC_API_KEY` | from console.anthropic.com → API Keys (optional — see below) |

4. **Deploy.** First build takes ~1–2 minutes.

5. **Point Supabase at your live URL.** In Supabase → *Authentication* →
   *URL Configuration*, set **Site URL** to your Vercel domain and add it to
   **Redirect URLs**. Without this, confirmation/password-reset emails link
   back to `localhost`.

### Notes

- **Referral links** build their URL from the incoming request host, so they
  automatically produce `https://yourdomain.com/pools/...` in production — no
  env var needed.
- **Email confirmation** stays on. After deploying, update *Site URL* and the
  *Redirect URLs* to your Vercel domain, or confirmation links will keep
  pointing at `localhost` and buyers won't be able to finish signing up.
- **Supabase's built-in mailer is rate-limited** (a few messages per hour) and
  is not meant for production volume. Before launch, connect a real SMTP
  provider under *Project Settings → Auth → SMTP Settings* — otherwise signups
  will silently stop receiving confirmation emails once you hit the cap.
- **Custom domain:** Vercel → *Settings → Domains*. Remember to update the
  Supabase Site URL again if you add one.

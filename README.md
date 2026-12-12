# Points

A small Nuxt 3 / Vue 3 app for tracking what your rewards points are worth. Nothing connects to financial accounts; you enter everything yourself.

- **Programs**: each balance, valued by your chosen source: The Points Guy, NerdWallet, or your own value per point.
- **Rewards checklist**: bonuses you're working toward. Checking one off adds its points to the program's balance.
- **Redemptions**: points spent on travel, with the cash price and taxes paid, so the app can show what you saved.
- **Year in review** (`/review/<year>`): points and value earned, cash saved, value per point redeemed, and your best redemption.

The app keeps a daily snapshot of the total value.

Styled with the eddieebeling.com design system (tokens, `size()` helper, Button, TextLink, NavLink copied from that repo).

## Run locally

```bash
npm install
cp .env.example .env   # set NUXT_SESSION_SECRET and NUXT_OWNER_EMAIL
npm run dev
```

Sign in with the owner email. Without a Resend key, the 6-digit code is printed in the dev server's terminal instead of being emailed. Local data is written to `.data/points/` (git-ignored).

## Deploy to Netlify

1. Push this repo to GitHub and import it in Netlify (`netlify.toml` sets `npm run build` and `dist`).
2. Set up email sending with [Resend](https://resend.com): add and verify your domain (it gives you DNS records to add), then create an API key.
3. In **Site configuration → Environment variables**, add:
   - `NUXT_SESSION_SECRET`: a random string of 32+ characters (`openssl rand -base64 48`)
   - `NUXT_OWNER_EMAIL`: the email you sign in with
   - `NUXT_RESEND_API_KEY`: your Resend API key
   - `NUXT_EMAIL_FROM`: the sender, e.g. `Points <signin@yourdomain.com>`, on the domain you verified
   - `NUXT_BETA_EMAILS`: optional, comma-separated testers who may sign in
   - `NUXT_ALLOW_SIGNUPS`: `false` for now
4. Deploy. Data is stored in Netlify Blobs (store `points`), created automatically.

## How it works

- `ssr: false` — the UI is a client-rendered SPA; Nitro server routes in `server/api` deploy as a Netlify Function.
- Views are routes: `/` overview, `/programs` (with `/programs/new`, `/programs/:id`, `/programs/:id/edit`), `/rewards` (`?view=earned`, `/rewards/new`, `/rewards/:id/edit`), `/redemptions` (`/redemptions/new`), `/review/:year` and `/settings`. Forms have their own routes and return to where they were opened from.
- `layouts/default.vue` is the app shell: header navigation on desktop, a bottom tab bar on phones. Portfolio data loads once and is shared across views (`usePortfolio`); the session is checked once per app load (`useSession`).
- It's an installable PWA (`@vite-pwa/nuxt`): a web app manifest, icons in `public/`, and a service worker that caches the app shell. `/api` requests always go to the network.
- Sign-in is by emailed one-time code. `POST /api/session/code` emails a 6-digit code (valid 10 minutes, one per minute, 5 attempts, stored hashed). `POST /api/session` exchanges it for a sealed, httpOnly session cookie that lasts 30 days. `server/middleware/auth.js` guards every other `/api` route.
- Storage is Nitro's `points` mount: Netlify Blobs in production, the filesystem in dev (`nuxt.config.js`).
- Netlify Blobs uses strong consistency, so a code or balance saved in one request is read correctly in the next.
- `GET /api/portfolio`, `POST /api/programs`, `PUT/DELETE /api/programs/:id`, `PUT /api/settings`, `POST /api/rewards`, `PUT/DELETE /api/rewards/:id`, `PUT /api/rewards/:id/earned`, `POST /api/redemptions` and `DELETE /api/redemptions/:id` read and write one JSON document per user at `users:<userId>:portfolio`.
- Rewards and redemptions move points in and out of balances, and deleting one reverses only what the app added. A reward logged as "already earned" without adding to the balance never changes it.

## Valuation sources

Published values live in `shared/programs.js` (`VALUATION_SOURCES` and `PROGRAM_PRESETS`), with each source's URL and the dates it was published and checked. Both sources update their numbers periodically: when refreshing, change the values and the dates together.

AwardWallet is a live source: `server/utils/awardwallet.js` fetches its public endpoint (`https://loyalty.awardwallet.com/v1/point-mile-values/list`) on demand, at most once a day, and caches the result in storage under `valuations:awardwallet`. A stale request waits up to 3 seconds for the refresh, sending the cached ETag, and otherwise uses the cached values; if nothing was ever fetched, the fallback values in `PROGRAM_PRESETS` apply. AwardWallet's terms require the line "Point and mile values are calculated and managed by AwardWallet." and a link to https://awardwallet.com/point-mile-values wherever its values are shown; the app does this in Settings, the overview and the programs list.

## Opening sign-ups

Only `NUXT_OWNER_EMAIL` can sign in today, and it opens the original `owner` data. To invite beta testers, list their emails in `NUXT_BETA_EMAILS` (comma-separated) and redeploy; remove an address to stop new sign-ins (an existing session lasts until it expires, or until `NUXT_SESSION_SECRET` changes). Set `NUXT_ALLOW_SIGNUPS=true` to let anyone sign in with their email: each new address gets its own empty portfolio, keyed by a hash of the email. The sign-in form gives the same response for every address, so it can't be used to find out who has an account.

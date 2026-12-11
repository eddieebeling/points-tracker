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
cp .env.example .env   # then set a password and a 32+ character session secret
npm run dev
```

Local data is written to `.data/points/` (git-ignored).

## Deploy to Netlify

1. Push this repo to GitHub and import it in Netlify (`netlify.toml` sets `npm run build` and `dist`).
2. In **Site configuration → Environment variables**, add:
   - `NUXT_APP_PASSWORD` — the password you sign in with
   - `NUXT_SESSION_SECRET` — a random string of 32+ characters (`openssl rand -base64 48`)
3. Deploy. Data is stored in Netlify Blobs (store `points`), created automatically.

## How it works

- `ssr: false` — the UI is a client-rendered SPA; Nitro server routes in `server/api` deploy as a Netlify Function.
- Views are routes: `/` overview, `/programs` (with `/programs/new`, `/programs/:id`, `/programs/:id/edit`), `/rewards` (`?view=earned`, `/rewards/new`, `/rewards/:id/edit`), `/redemptions` (`/redemptions/new`), `/review/:year` and `/settings`. Forms have their own routes and return to where they were opened from.
- `layouts/default.vue` is the app shell: header navigation on desktop, a bottom tab bar on phones. Portfolio data loads once and is shared across views (`usePortfolio`); the session is checked once per app load (`useSession`).
- It's an installable PWA (`@vite-pwa/nuxt`): a web app manifest, icons in `public/`, and a service worker that caches the app shell. `/api` requests always go to the network.
- `POST /api/session` checks the password and sets a sealed, httpOnly session cookie. `server/middleware/auth.js` guards every other `/api` route.
- `GET /api/portfolio`, `POST /api/programs`, `PUT/DELETE /api/programs/:id`, `PUT /api/settings`, `POST /api/rewards`, `PUT/DELETE /api/rewards/:id`, `PUT /api/rewards/:id/earned`, `POST /api/redemptions` and `DELETE /api/redemptions/:id` read and write one JSON document per user at `users:<userId>:portfolio`.
- Rewards and redemptions move points in and out of balances, and deleting one reverses only what the app added. A reward logged as "already earned" without adding to the balance never changes it.

## Valuation sources

Published values live in `shared/programs.js` (`VALUATION_SOURCES` and `PROGRAM_PRESETS`), with each source's URL and the dates it was published and checked. Both sources update their numbers periodically: when refreshing, change the values and the dates together.
- Storage is Nitro's `points` mount: Netlify Blobs in production, the filesystem in dev (`nuxt.config.js`).

## Adding accounts later

Data is already keyed by user id (currently always `owner`). To go multi-user, replace the password check in `server/api/session.post.js` with real sign-up/sign-in and store the user's id in the session; the API and data layout stay the same. The first account can take over the `owner` data by mapping its id or copying the key.

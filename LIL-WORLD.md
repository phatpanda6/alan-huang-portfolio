# Lil World availability page

A shared page for working out when everyone is free from 11 to 31 December 2026
(Melbourne time). Each tap saves straight away, and everyone with the page
open sees the change within a few seconds, without refreshing.

- Page: `/lil-world`, in production at
  https://alan-huang-portfolio.vercel.app/lil-world
- API: `/api/lil-world` (`app/api/lil-world/route.ts`)
- Code: `app/lil-world/`

## How it works

- Storage is **Upstash Redis** (free tier), connected to the Vercel project.
  The browser never sees the database key. All reads and writes go through
  `/api/lil-world`, which only accepts valid names, dates (11–31 Dec 2026),
  hours (9am–10pm) and values (free, maybe, not free), and notes of up to
  200 characters.
- People can mark a whole day ("All day free" or "Not free"), a time of day
  (Morning 9am–12pm, Afternoon 12–5pm, Evening 5–10pm), or exact hours
  between 9am and 10pm. Everything is stored per hour, so the best-days
  ranking finds the exact window when the most people overlap.
- "Not free" is saved as an answer, so it is different from not replying.
- Each tap sends one small request. Taps from one phone are sent in order, so
  quick double taps end up in the right state.
- Open pages check for changes every 3 seconds, and only while the tab is
  visible. When nothing has changed, a check costs a single database read.

Data in Redis:

```
lil-world-dec-2026:availability  hash  "{name}|{2026-12-DD}|{hour}" -> "free" | "maybe" | "no"
                                 (hour 9 = 9am–10am … 21 = 9pm–10pm)
lil-world-dec-2026:notes         hash  "{name}" -> note
lil-world-dec-2026:version       number, bumped on every change
```

## One-time setup (about 2 minutes, no new account)

1. Open the project in Vercel: https://vercel.com → **alan-huang-portfolio**.
2. Go to the **Storage** tab → **Create Database** → pick **Upstash for Redis**
   (under Marketplace) → **Continue**.
3. Pick the **Free** plan and the **Sydney (ap-southeast-2)** region, name it
   `lil-world`, and click **Create**.
4. When it asks which projects to connect, tick **alan-huang-portfolio** for
   Production and Preview. Vercel adds `KV_REST_API_URL` and
   `KV_REST_API_TOKEN` to the project automatically.
5. Redeploy: **Deployments** → latest Production deployment → **⋯** →
   **Redeploy**. Environment variables only take effect on a new deployment.
6. Open https://alan-huang-portfolio.vercel.app/lil-world. The status pill
   should say **Live · updates for everyone**. If it says **Database not set
   up yet**, the redeploy hasn't happened, or the database isn't connected to
   this project.

If you would rather create the database at https://upstash.com directly, add
its `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` to the Vercel
project's environment variables instead. The page accepts either naming.

## On phones

The page has a bottom tab bar (My days, Best days, Day by day) and can be added
to the home screen: in Safari tap Share → Add to Home Screen, or in Chrome
tap ⋮ → Add to Home screen. It then opens full screen like an app. On a
desktop or a wide tablet, your days sit on the left and the group view stays on
the right.

## Keeping it running

- Upstash's free plan allows 500,000 commands a month and 256 MB of data. A
  group of six with the page open uses a small fraction of that, because
  polling stops when the tab is in the background.
- Upstash may archive a free database after a long period of no use. Opening
  the page counts as use.
- To reset everything, open the database in Upstash's **Data Browser** and
  delete the three `lil-world-dec-2026:*` keys.
- To reuse the page for another event, change `EVENT_ID` and the dates in
  `app/lil-world/schedule.ts`.

## Local development

```bash
# Copy the two KV_* values from Vercel → Settings → Environment Variables
KV_REST_API_URL=... KV_REST_API_TOKEN=... npm run dev
# open http://localhost:3000/lil-world in two browsers
```

Without those variables, the page loads but says the database isn't set up,
and taps are not saved.

# Lil World availability page

A shared page for working out when everyone is free from 11 to 31 December 2026
(Melbourne time). Each tap saves straight to Firebase Realtime Database, and
everyone who has the page open sees the change without refreshing.

- Page: `/lil-world`, in production at
  https://alan-huang-portfolio.vercel.app/lil-world
- Code: `app/lil-world/`
- Database rules: `database.rules.json`

## Data model

```
events/lil-world-dec-2026/
  availability/{personName}/{2026-12-DD}/{morning|afternoon|evening} = "free" | "maybe"
  notes/{personName} = "optional note, up to 200 characters"
```

Clearing a slot deletes its key. Anyone who saves something under a new name
shows up for everyone else.

## One-time Firebase setup (about 5 minutes)

1. Go to https://console.firebase.google.com and click **Create a project**.
   Call it something like `lil-world`. You can turn Google Analytics off. The
   free Spark plan is all you need.
2. In the left menu open **Build → Realtime Database** and click **Create
   Database**. Pick **Singapore (asia-southeast1)**, the closest location to
   Melbourne, then **Start in locked mode**.
3. Open the **Rules** tab, replace everything with the contents of
   `database.rules.json` from this repo, and click **Publish**.
   These rules let anyone with the link read and write
   `events/lil-world-dec-2026` and nothing else. They also only accept valid
   dates (11–31 Dec 2026), slots (morning, afternoon, evening) and values
   (free, maybe).
4. On the **Data** tab, copy the database URL at the top. It looks like
   `https://lil-world-xxxxx-default-rtdb.asia-southeast1.firebasedatabase.app`.
5. Connect the page using one of these two options:
   - **Vercel (no code change):** Project → Settings → Environment Variables →
     add `NEXT_PUBLIC_LIL_WORLD_DATABASE_URL` with that URL for Production
     (and Preview if you like), then redeploy.
   - **Or in code:** paste the URL into `DATABASE_URL` in
     `app/lil-world/firebase.ts` and push.
6. Open the page. The status pill should say **Live · updates for everyone**.
   If it says **Not connected**, the URL hasn't been picked up yet. Redeploy
   after you add the environment variable.

There is no login, and no Firebase API key is needed. The database URL is not
a secret; the rules are what protect the database.

### Optional: deploy the rules from the command line

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only database --project <your-project-id>
```

## Keeping it running

- The free plan gives 1 GB of storage, 10 GB of downloads a month and 100
  simultaneous connections. A group of six uses a tiny fraction of that.
- To reset everything, delete the `events/lil-world-dec-2026` node on the
  **Data** tab.
- To reuse the page for another event, change `EVENT_ID` and the dates in
  `app/lil-world/schedule.ts`, and update the event path and date pattern in
  `database.rules.json`.

## Local testing with the Firebase emulator

```bash
npx firebase-tools emulators:start --only database --project demo-lil-world
npm run build && npx next start -p 3100
# open http://localhost:3100/lil-world?emulator=127.0.0.1:9000 in two browsers
```

The `?emulator=` parameter only works on localhost.

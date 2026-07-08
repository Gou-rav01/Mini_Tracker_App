# Mini Tracker

## Setup steps

1. Clone the repo and install dependencies:
   ```bash
   git clone <your-repo-url>
   cd Mini_Tracker_App
   npm install
   ```

2. Create a free project at [supabase.com](https://supabase.com).

3. In Supabase, open **SQL Editor**, paste the full contents of `supabase/migrations/001_initial_schema.sql`, and run it.

4. Deploy the Edge Function:
   ```bash
   supabase functions deploy pending-summary
   ```
   Run this after linking your local project to your Supabase project.

5. In Supabase, go to **Project Settings → API** and copy:
   - Project URL
   - `anon` public key

6. Create your env file:
   ```bash
   cp .env.example .env
   ```
   Then put your values in `.env`:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=your_project_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   ```
   Do not commit `.env` or use the service role key.

7. Start the app:
   ```bash
   npm start
   ```
   Press `i` for iOS simulator or `a` for Android emulator.

8. Sign up in the app and start adding items.

   For local testing, you can turn off email confirmation in Supabase: **Authentication → Providers → Email**.

9. Expo Go version (Android)
If Play Store Expo Go shows “incompatible”, install Expo Go for your SDK from
[https://expo.dev/go](https://expo.dev/go) (pick your device + latest SDK). Then scan the QR code shown by `npm start`.

## Bonus: test the Edge Function (pending-summary)

1. Make sure `pending-summary` is deployed (`supabase functions deploy pending-summary`).
2. Open the app → sign in → go to **My Items**.
3. Create an item with `status = pending` and confirm the summary card shows the correct pending count/total (₹).
4. Change that item to `done` and confirm the summary updates.

How it works: the app calls `pending-summary` via `supabase.functions.invoke`, and the function computes `pendingCount` + `pendingTotal` for the signed-in user using RLS.

## Bonus: test offline-first (create while offline)

1. Sign in, then turn on airplane mode (or disable Wi‑Fi/data).
2. Tap `+` and create a new item.
3. The item should appear immediately (from the local cache).
4. Turn connectivity back on, and the queued insert should sync to Supabase and update the list.

Note: offline editing is blocked in this take-home version; offline-first is implemented for creating new items only.

## Trade-offs made

- Chose Realtime as the real-world feature instead of offline-first because it is simpler to implement and demo in the take-home timeline.
- Bonus Edge Function: `pending-summary` returns pending item count and pending total, and the app shows that summary at the top of the list.
- Bonus offline-first: create new items while offline using a local cache + a queued insert. When the device reconnects, the queued inserts sync to Supabase and the list updates.
- On realtime events, the app refetches the full list instead of patching individual rows. This keeps behavior simple and reliable for small/medium lists.
- Edit screen loads items and finds by id in memory instead of a dedicated `getItemById` query to keep the service layer minimal.
- UI is intentionally simple and functional, without animation-heavy polish.

## What I would do differently with more time

- Add tests for auth flow, items service, and key UI interactions.
- Improve list performance for large datasets (pagination, row memoization, `getItemLayout`).
- Expand offline-first to cover edit/delete, plus conflict resolution.
- Add stronger client-side form validation and better loading/empty/error states.
- Generate and use Supabase database types directly from schema.

## Part 2 — Written Questions

### 1) Where did you put the Supabase anon key, and why is it acceptable (or not) to ship it in the app bundle? What must protect the data instead?
I put the anon key in `.env` as `EXPO_PUBLIC_SUPABASE_ANON_KEY` and the URL as `EXPO_PUBLIC_SUPABASE_URL`. In Expo, `EXPO_PUBLIC_*` values are bundled client-side, so the anon key is visible, but that is expected because it is a public key. The anon key should only identify the project, not grant elevated access. Data must be protected by Supabase Auth + strict Row Level Security policies on tables.

### 2) Your FlatList of 2,000 items is janky. Name three concrete things you’d check or change.
First, I would reduce unnecessary re-renders by memoizing row components and stabilizing handlers passed into `renderItem`. Second, I would tune FlatList virtualization (`initialNumToRender`, `maxToRenderPerBatch`, `windowSize`) and add `getItemLayout` if row height is fixed. Third, I would reduce expensive work inside rows (formatting, inline objects/functions) and move heavy work outside render or cache it. If needed, I would add pagination so we do not render all 2,000 records at once.

### 3) A user reports “my items disappeared.” Walk through how you’d debug this in production (what logs/tools, in what order).
I would start by checking auth/session state for that user (correct account, token expiry, recent sign-ins) using app logs and Supabase Auth logs. Next, I would query the database directly for that user’s `user_id` to confirm whether rows are actually missing or just not returned to the client. Then I would inspect API/network logs and client error logs for RLS denials, filtering bugs, or realtime refresh issues that could overwrite local state. Finally, I would review recent deployments/migrations to catch schema, policy, or query regressions.

### 4) When would you choose an Edge Function over doing the work client-side?
I would choose an Edge Function when logic must run in a trusted server environment, such as using secret keys, service-role operations, or webhook handling. It is also better for heavy aggregation/validation that should be centralized and consistent across clients. Client-side logic is fine for basic authenticated CRUD that is already constrained by RLS. In short: use Edge Functions for secure or shared backend workflows, and client-side for simple UI-driven operations.

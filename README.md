# Mini Tracker

A React Native (Expo) expense/bill tracker backed by Supabase. Users sign in, manage personal items (title, amount, status), and see live list updates via Supabase Realtime.

## Features

- Email/password auth with session persistence across app restarts
- CRUD for items (title, amount, pending/done status, `created_at`)
- Pull-to-refresh on the items list
- **Realtime**: list refreshes when rows change in Supabase (test with two simulators or the dashboard)
- Row Level Security — users can only access their own data

## Tech stack

- Expo SDK 57 + Expo Router
- TypeScript
- Supabase (Auth, Postgres, Realtime)

## Project structure

```
src/
  app/           # Screens (expo-router)
  components/    # Reusable UI
  hooks/         # useAuth, useItems
  services/      # supabase, auth, items
  types/         # Shared TypeScript types
supabase/
  migrations/    # SQL schema + RLS
```

## Setup

### 1. Clone and install

```bash
git clone <your-repo-url>
cd Mini_Tracker_App
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a free project.
2. Wait for the database to finish provisioning.

### 3. Run the database migration

1. Open **Supabase Dashboard → SQL Editor**.
2. Paste and run the contents of `supabase/migrations/001_initial_schema.sql`.
3. Confirm the `items` table exists under **Table Editor**.
4. Under **Database → Replication**, confirm `items` is in the `supabase_realtime` publication (the migration adds it).

### 4. Configure environment variables

```bash
cp .env.example .env
```

Fill in values from **Project Settings → API**:

| Variable | Where to find it |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | `anon` `public` key |

**Do not** commit `.env` or add the **service role** key to the app.

### 5. Disable email confirmation (optional, for local dev)

For faster testing without checking email:

**Authentication → Providers → Email** → turn off **Confirm email**.

### 6. Run the app

```bash
npx expo start
```

Press `i` for iOS simulator or `a` for Android emulator.

### 7. Test realtime

1. Sign in on two simulators (or one simulator + Supabase Table Editor).
2. Create or edit an item on one device.
3. The other device’s list should refresh automatically.

## Commit history

| Commit | Description |
|---|---|
| `Initial commit` | Expo starter template |
| `setup-project-structure` | Dependencies, folders, env template |
| `setup-supabase` | SQL migration + typed client |
| `feat-auth` | Sign up/in, session persistence, error states |
| `feat-items-crud` | List, create, edit, delete, pull-to-refresh |
| `feat-realtime` | Live updates via Supabase Realtime |
| `docs-readme` | Documentation and written answers |

## Trade-offs

- **Realtime over offline-first**: Realtime is simpler to implement in the time box and easy to demo with two simulators. Offline-first would need a local queue and conflict resolution.
- **Full refetch on realtime events**: Instead of patching individual rows in state, the hook refetches the list. Simpler and correct for small lists; would switch to incremental updates for large datasets.
- **No dedicated `fetchItemById`**: The edit form loads all items and finds by id. Fine for a take-home; would add a single-row query in production.
- **Functional UI**: Plain React Native `StyleSheet` — no design system or animations, as required.

## With more time

- Add unit tests for auth error mapping and items service
- Paginate the FlatList and optimize row rendering (`memo`, `getItemLayout`)
- Add offline support with a local SQLite cache and sync queue
- Generate Supabase types with `supabase gen types typescript`
- Add input validation with Zod and better loading skeletons
- Set up EAS Build and environment-specific config

---

## Written questions

### 1. Where did you put the Supabase anon key, and why is it acceptable to ship it in the app bundle?

The anon key lives in `.env` as `EXPO_PUBLIC_SUPABASE_ANON_KEY` (see `.env.example`). Expo inlines `EXPO_PUBLIC_*` vars at build time, so the key ends up in the client bundle. That is acceptable because the anon key is designed to be public — it only identifies the project to Supabase. **Row Level Security policies** on the database are what actually protect data: every query runs as the authenticated user, and policies restrict rows to `auth.uid() = user_id`. The **service role key** must never ship in the app; it bypasses RLS.

### 2. Your FlatList of 2,000 items is janky. Name three concrete things you’d check or change.

1. **Memoize row components** with `React.memo` and pass stable `useCallback` handlers so rows don’t re-render on unrelated parent updates.
2. **Tune FlatList props**: set `initialNumToRender`, `maxToRenderPerBatch`, `windowSize`, and add `getItemLayout` if row height is fixed — reduces layout work during scroll.
3. **Reduce per-row work**: avoid inline functions/styles in `renderItem`, simplify the row JSX, and move formatting (currency, dates) out of render or cache results; consider pagination or virtualized sections if 2,000 rows are always in memory.

### 3. A user reports “my items disappeared.” How would you debug this in production?

1. **Confirm identity**: check auth logs in Supabase (same user id / email as before?) and whether the session expired or they signed into a different account.
2. **Query the database**: run a service-role query (server-side only) for `items` where `user_id = <their uid>` — if rows exist, it’s a client/cache issue; if not, investigate deletes or a bad migration.
3. **Check RLS and errors**: look at client network logs / Sentry for 401/403 or empty responses; verify RLS policies weren’t changed and Realtime/refetch isn’t overwriting state with an error silently.
4. **Audit trail**: if available, check Postgres logs or add an `deleted_at` soft-delete column to distinguish user delete vs. data loss.

### 4. When would you choose an Edge Function over doing the work client-side?

Use an Edge Function when the work must stay **secret** (API keys, service role), **trusted** (payments, webhooks, admin actions), or **centralized** (aggregations across many rows, cron jobs, sending email). Client-side is fine for CRUD guarded by RLS and simple UI logic. Example from this project: computing a “total pending amount” server-side avoids shipping aggregation logic the user could tamper with and keeps heavy queries off the device.

## License

See [LICENSE](LICENSE).

# Tallynest

> A privacy-first expense tracker — works fully offline, syncs securely to the cloud, and locks
> with Face ID.

Tallynest is a React Native (Expo + TypeScript) app built offline-first: every expense you record
lands in a local SQLite database that is the **source of truth**, and syncs to Supabase when the
network allows. Financial data stays protected behind biometric lock and Keychain/Keystore-backed
session storage.

## Features

- **Offline-first CRUD** — add, edit, and delete expenses with zero connectivity.
- **Automatic sync** — reconnect and pending changes push to the cloud; a badge shows
  synced/pending state. Multi-device consistent via last-write-wins on `updated_at`.
- **Google + Apple SSO** — Supabase Auth; session tokens live in the iOS Keychain / Android
  Keystore (`expo-secure-store`), never in plain storage.
- **Biometric app lock** — Face ID / Touch ID gate on launch, toggleable in Settings.
- **Monthly insights** — per-category donut chart and breakdown, rendered with a hand-rolled
  `react-native-svg` chart.
- **Receipts** — attach a photo to any expense.

## Stack

| Layer | Choice |
|---|---|
| Framework | React Native + Expo (dev client), TypeScript strict |
| Navigation | React Navigation (native stack + bottom tabs) |
| Local data | expo-sqlite (source of truth) |
| Backend | Supabase (Postgres + Auth + Storage) |
| Sync | Custom push/pull engine — `updated_at` watermark, soft deletes, LWW |
| Security | expo-secure-store + expo-local-authentication |
| State | Zustand (session, settings, sync status) |
| Build/deploy | EAS Build → TestFlight + Play Internal |

## Architecture

```
src/
├─ app/          # entry, providers, navigation
├─ core/         # theme tokens, components, db, sync, security, supabase
└─ features/     # auth, expenses, insights, settings
```

### Offline-first sync model

Local SQLite is authoritative. Every mutation writes locally first and marks the row `pending`.
A sync pass (triggered on reconnect, foreground, and after mutations):

1. **Push** — upsert all pending rows to Supabase (soft deletes travel as `deleted = true`).
2. **Pull** — fetch remote rows newer than the local watermark (`max(updated_at)` of synced rows)
   and apply them with last-write-wins.

Conflicts resolve by `updated_at` — a deliberate simplification that is correct for a
single-user, multi-device model and easy to reason about.

### Security model

- Session tokens are stored via a custom `supabase-js` storage adapter backed by
  Keychain/Keystore — never AsyncStorage.
- Optional biometric gate arms on cold start before any data renders.
- Supabase RLS restricts every row to its owner.

## Getting started

```bash
npm install
cp .env.example .env   # add Supabase credentials (optional — app runs offline without them)
npx expo prebuild
npx expo run:ios       # or: npx expo run:android
```

Without Supabase credentials the app runs in **local-only mode**: full expense tracking offline,
with cloud sign-in and sync disabled.

To set up the backend, run `supabase/migrations/0001_expenses.sql` in the Supabase SQL editor and
enable the Google and Apple providers in Auth settings.

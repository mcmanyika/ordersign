# ToraOrder

ToraOrder is a production-oriented [Next.js](https://nextjs.org) App Router experience for restaurants that want to retire paper delivery pickup sheets. Drivers use a touch-first kiosk (or a QR-linked mobile flow) while managers operate a Firebase-authenticated admin console with live Firestore data, CSV export, analytics, and multi-store controls.

## Features

- **Kiosk & mobile pickup**: Full-screen tablet layout, animated success state, automatic reset, offline indicator, and light/dark themes.
- **Admin console**: Email/password login, realtime pickup table, search, date range + store filters, pagination, CSV export, summary metrics, analytics charting, QR generator, store CRUD, and profile settings.
- **Security model**: Firestore rules gate reads to admins, allow authenticated (including anonymous) creates with schema validation, and restrict store writes to admins. Admins are defined by `adminUsers/{uid}` (self-service sign-up when `siteConfig/app.openAdminSignup` is true or unset; see README). Each user may **read only** their own `adminUsers/{uid}` document for gating.

## Local development

```bash
npm install
cp .env.example .env.local
# Add Firebase keys and optional NEXT_PUBLIC_APP_URL (production URL for QR codes)
npm run dev
```

Visit `http://localhost:3000` for the marketing splash, `/kiosk` for the tablet experience, `/pickup` for the mobile-friendly form (supports `?store={storeId}`), `/admin/login` to sign in, and `/admin/signup` when open registration is enabled.

## Firebase setup

1. Create a Firebase project at [https://console.firebase.google.com](https://console.firebase.google.com).
2. Enable **Firestore** in production mode, then replace the default rules with the contents of `firestore.rules` in this repo.
3. Enable **Authentication → Sign-in methods**:
   - **Email/Password** for admins.
   - **Anonymous** for kiosk + mobile pickup writers (required so Firestore rules can stay locked down while tablets stay passwordless).
4. **Admin access** (pick one):
   - **Open registration (easiest):** Leave `siteConfig/app` unset, or create it with `{ "openAdminSignup": true }`. Then use **Admin → Create an admin account** (`/admin/signup`) to register; the app creates `adminUsers/{uid}` for you.
   - **Manual:** Register your first admin in Authentication, copy their UID, and create `adminUsers/{uid}` in Firestore (any marker fields are fine).
5. After onboarding, **lock registration**: create or update `siteConfig/app` with `{ "openAdminSignup": false }` so new public sign-ups cannot mint `adminUsers` docs.
6. Create at least one document in the `stores` collection (or use **Admin → Stores** after you can sign in) so the kiosk can populate the store selector.
7. Deploy indexes (first build/run will also print a link if Firestore requests a composite index):

```bash
firebase deploy --only firestore:indexes --project YOUR_PROJECT_ID
firebase deploy --only firestore:rules --project YOUR_PROJECT_ID
```

## Firestore data model

### `pickupLogs`

| Field | Type | Notes |
| --- | --- | --- |
| `storeId` | string | Foreign key to `stores` |
| `driverName` | string |  |
| `company` | string | DoorDash, Uber Eats, etc. |
| `customerName` | string |  |
| `orderNumber` | string | Legacy field; new kiosk entries store an empty string |
| `storeLocation` | string | Filled from the selected store (not shown on the driver form) |
| `signature` | string \| null | Legacy; always `null` for new entries |
| `createdAt` | timestamp | Indexed for queries |
| `formattedDate` | string | Human-readable date |
| `formattedTime` | string | Human-readable time |

### `stores`

`name`, `slug`, `address`, `createdAt`, `updatedAt`

### `adminUsers`

One document per admin; document ID = Firebase Auth **UID**. Self-service sign-up writes `{ "role": "admin", "createdAt": <server timestamp> }` when allowed by rules. You can still create or edit these documents manually in the console. Each user may **read only** their own `adminUsers/{uid}`.

### `siteConfig`

- **`siteConfig/app`**: optional flags. Field **`openAdminSignup`** (boolean): if `true` or the document is **missing**, `/admin/signup` is allowed (rules + UI). Set **`openAdminSignup`: `false`** to disable new public admin registrations after onboarding.

## Troubleshooting

### “Missing or insufficient permissions”

- **Redeploy rules** after changing them: `firebase deploy --only firestore:rules --project YOUR_PROJECT_ID`
- **Admin dashboard**: Create `adminUsers/{yourEmailAuthUid}` in Firestore, complete **Create an admin account** at `/admin/signup` when registration is open, or ask an owner to invite you.
- **Kiosk / store list**: Requires a signed-in session (including Anonymous). Enable Anonymous under Authentication → Sign-in method if needed.
- **Indexes**: If the error only happens with date/store filters, use the index URL from the browser console or deploy `firestore.indexes.json`.

## Vercel deployment

1. Import the project in [Vercel](https://vercel.com) and select the Next.js preset (connect your git provider in the Vercel dashboard).
3. Add environment variables in Vercel (**Production** and **Preview** as needed): all `NEXT_PUBLIC_FIREBASE_*` values from `.env.example`, plus **`NEXT_PUBLIC_APP_URL`** set to your live site (e.g. `https://your-app.vercel.app`, no trailing slash). QR codes use this URL so printed codes keep working outside localhost.
4. Update Firebase **Authentication → Authorized domains** to include your Vercel hostname (for example `your-app.vercel.app`).
5. Deploy. After the first deploy, revisit Firestore indexes if the console surfaces any composite index URLs from query errors.

## Operational notes

- **Realtime limits**: The dashboard subscribes with a rolling cap (`2500` docs) for performance. Narrow the date range if you approach that volume.
- **Hardening**: Layer Firebase App Check on public endpoints when you are ready for additional abuse protection beyond Anonymous + rules validation.

## Scripts

```bash
npm run dev    # local development
npm run build  # production build
npm run start  # serve the production build
npm run lint   # eslint
```

## Tech stack

Next.js App Router · Tailwind CSS v4 · Firebase Authentication · Cloud Firestore · Recharts · Framer Motion · `qrcode.react`

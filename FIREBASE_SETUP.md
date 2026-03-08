# Firebase Setup

If sign-in is failing, verify these items in this order.

## 1) Environment variables
Create `.env.local` in project root:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

Restart the dev server after editing env vars.

## 2) Enable Google sign-in provider
Firebase Console -> Authentication -> Sign-in method -> Google -> Enable.

## 3) Add authorized domains
Firebase Console -> Authentication -> Settings -> Authorized domains.
Add:

- `localhost`
- `127.0.0.1`
- your production domain

## 4) Verify Firestore collection names
This app stores sheets in `documents` collection.

## 5) Common auth errors
- `auth/unauthorized-domain`: add the current domain to authorized domains.
- `auth/operation-not-allowed`: Google provider is disabled.
- `auth/invalid-api-key`: wrong API key in `.env.local`.
- popup blocked: allow popups; app will try redirect sign-in fallback.

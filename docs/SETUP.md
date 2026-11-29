# StockSphere Setup Guide

## 1. Prerequisites
- Node.js 18+ (recommended 20+)
- npm
- Firebase project (Spark plan is sufficient)

## 2. Install

```bash
npm install
```

## 3. Firebase Configuration

1. Create a Firebase project.
2. Enable **Authentication > Email/Password**.
3. Create **Cloud Firestore** database.
4. Copy web app config values.
5. Create `.env` from `.env.example`:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

6. Apply `firestore.rules` in Firebase Console.
7. Add indexes from `firestore.indexes.json` if prompted.

## 4. Run

```bash
npm run dev
```

## 5. Build

```bash
npm run build
npm run preview
```

## 6. Initial Admin Provisioning
Signup creates STAFF users by default. For the first admin:
1. Sign up a user.
2. In Firestore Console, open `users/{uid}`.
3. Set `role` to `ADMIN`.
4. Log in again; use User Management for future role changes.

## 7. Seed Demo Data
Login as ADMIN → Settings → **Seed Demo Data**. 
Seeds products, categories, customers, suppliers, warehouses, orders, transactions. Skips if products already exist.

## 8. Troubleshooting
- **Setup screen shown:** missing Firebase env vars; check `.env` and restart dev server.
- **Permission denied:** deploy/check Firestore rules and user role.
- **Data not loading:** verify Firestore collections/rules and network/auth state.
- **Build warning large chunk:** build still succeeds; can be optimized with code-splitting later.
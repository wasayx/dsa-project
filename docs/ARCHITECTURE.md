# StockSphere Architecture

## 1. Overview
StockSphere is a client-side React SPA built with Vite. It uses Firebase Authentication for identity and Cloud Firestore as the primary persistent database. Custom DSA implementations live in `src/dsa/` and are integrated into business workflows through the DataContext.

## 2. High-Level Architecture

```text
Browser (React SPA)
  ├── UI Layer (Pages, Components, Layout)
  ├── State Layer (AuthContext, DataContext, ToastContext)
  ├── DSA Layer (custom in-memory structures/algorithms)
  ├── Service/Firebase Layer (auth, firestore helpers)
  └── Local Storage (UI prefs, non-sensitive cache)

Firebase
  ├── Authentication (email/password)
  └── Cloud Firestore (business data)
```

## 3. Folder Structure

```text
src/
  components/        Reusable UI and layout
  pages/             Route-level modules
  context/           Global state/providers
  firebase/          Firebase init/auth/firestore helpers
  dsa/               Custom data structures and algorithms
  utils/             Constants, storage, CSV, seed
  hooks/             Custom hooks (extensible)
  services/          Service layer (extensible)
```

## 4. Key Modules

### AuthContext
- Subscribes to Firebase auth state.
- Loads user profile from `users/{uid}`.
- Exposes login/register/logout/reset/role checks.

### DataContext
- Loads Firestore collections.
- Builds/rebuilds in-memory DSA structures.
- Exposes CRUD and domain operations (inventory adjust, undo, notifications).
- Uses Firestore `runTransaction` for stock/order consistency.

### DSA Layer
- Pure JavaScript classes/functions.
- No built-in replacement for assessed structures.
- Used by both business pages and DSA visualizers.

## 5. Data Flow

1. User authenticates via Firebase Auth.
2. AuthContext loads Firestore user profile.
3. DataContext fetches collections and initializes DSA structures.
4. UI reads from DataContext state.
5. Mutations write to Firestore, then local state/DSA are updated.
6. Inventory/order critical operations use transactions.

## 6. Routing & Access Control
- React Router handles navigation.
- `ProtectedRoute` guards authenticated/role-restricted routes.
- Layout renders role-aware sidebar.

## 7. Persistence Strategy
- **Firestore:** primary business data.
- **localStorage:** sidebar/preferences/non-sensitive UI state.
- **Firebase Auth:** session persistence managed by Firebase.

## 8. Design System
- Tailwind CSS v4 theme tokens in `src/index.css`.
- Reusable common components: Button, Card, Input, Modal, Table, Badge, etc.
- Light, clean SaaS visual style.
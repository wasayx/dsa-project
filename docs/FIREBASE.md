# Firebase Documentation

## 1. Firebase Services Used
- **Firebase Authentication** (Email/Password)
- **Cloud Firestore**

Not used: Storage, Hosting, Functions, Realtime Database, Blaze-dependent services.

## 2. Environment Variables
Defined in `.env` (see `.env.example`):

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

## 3. Authentication Flow
- Signup: `createUserWithEmailAndPassword` + create `users/{uid}` profile.
- Login: `signInWithEmailAndPassword`.
- Reset: `sendPasswordResetEmail`.
- Logout: `signOut`.
- Session persistence: managed by Firebase Auth.

## 4. Firestore Collections

### users
`uid, name, email, role, status, createdAt, updatedAt`

### products
`name, sku, barcode, description, categoryId, supplierId, warehouseId, costPrice, sellingPrice, quantity, minimumStock, unit, imageUrl, status, createdAt, updatedAt`

### categories
`name, description, createdAt`

### orders
`orderNumber, customerId, items, subtotal, discount, tax, total, status, paymentStatus, priority, createdAt, updatedAt`

### customers
`name, email, phone, address, createdAt`

### suppliers
`name, email, phone, address, contactPerson, createdAt`

### warehouses
`name, location, capacity, status, connections, createdAt`

### transactions
`productId, type, quantity, previousQuantity, newQuantity, reason, userId, createdAt`

### notifications
`title, message, type, read, createdAt`

## 5. Security Rules
See `firestore.rules`. Key points:
- Users can read own profile; admins can manage users.
- Signup creates own user doc with `role == STAFF`.
- Role updates restricted to admin.
- Manager/admin manage catalog/supply entities.
- Staff can read/create operational records as allowed.

## 6. Indexes
See `firestore.indexes.json` for suggested composite indexes.

## 7. Consistency
- Inventory adjustments and order stock deduction/restock use `runTransaction`.
- Transactions are created alongside quantity updates.
- Negative inventory is blocked by validation/checks.
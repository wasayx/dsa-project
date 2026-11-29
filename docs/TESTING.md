# StockSphere Testing & Verification

## 1. Automated/Build Verification
- **Production build:** `npm run build` (verified passing).
- **Lint:** `npm run lint` (optional; not required for build).

## 2. Manual Smoke Test Checklist

### Auth
- [ ] Signup creates STAFF user profile in Firestore.
- [ ] Login/logout works.
- [ ] Forgot password sends reset email.
- [ ] Protected routes redirect unauthenticated users.
- [ ] Role-restricted routes block unauthorized roles.

### Data & CRUD
- [ ] Create/edit/delete products, categories, customers, suppliers, warehouses.
- [ ] Inventory stock in/out/adjust/transfer creates transactions.
- [ ] Undo last inventory change restores previous quantity.
- [ ] Create order deducts stock; cancel/return restocks.
- [ ] Reports/CSV export work.

### DSA
- [ ] Linked List/BST/AVL update on product changes.
- [ ] Stack undo works in inventory.
- [ ] Queue shows pending orders; enqueue/dequeue behavior demonstrable.
- [ ] Min/Max heap reflect stock/sales priorities.
- [ ] Graph BFS/DFS/Dijkstra produce correct outputs.
- [ ] Sorting/searching visualizers and benchmarks run.

## 3. Known Validation Notes
- Requires live Firebase config for E2E testing.
- First admin must be provisioned manually in Firestore or via secure admin process.
- Firestore rules must be deployed for security enforcement.
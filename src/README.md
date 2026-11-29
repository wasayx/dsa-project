# StockSphere Source (`src/`)

This directory contains the StockSphere application source code.

## Structure

- `assets/` - Static assets
- `components/` - Reusable UI components
  - `common/` - Buttons, cards, inputs, modal, table, badges, etc.
  - `layout/` - App shell (sidebar/topbar)
  - `dashboard/`, `products/`, `inventory/`, `orders/`, `dsa/` - Feature components
- `context/` - React Context providers
  - `AuthContext.jsx` - Firebase auth + user profile/role
  - `DataContext.jsx` - Firestore data loading, CRUD, DSA sync, inventory/order transactions
  - `ToastContext.jsx` - Toast notifications
- `dsa/` - Custom Data Structures & Algorithms (manual implementations)
  - `linear/` - SinglyLinkedList, DoublyLinkedList, Stack, Queue
  - `trees/` - BST, AVLTree
  - `heaps/` - MinHeap, MaxHeap
  - `graphs/` - Graph, Dijkstra
  - `algorithms/` - Searching, Sorting, Recursion
  - `benchmarks/` - Benchmark utilities
- `firebase/` - Firebase config, auth helpers, firestore helpers
- `pages/` - Route pages grouped by module (auth, dashboard, products, inventory, orders, customers, suppliers, warehouses, analytics, dsa, admin)
- `services/` - Service layer (extensible)
- `utils/` - constants, localStorage helpers, CSV export, seed data
- `hooks/` - Custom hooks (extensible)
- `styles/` - Additional styles (extensible)
- `App.jsx` - Router and provider composition
- `main.jsx` - App entry
- `index.css` - Tailwind v4 theme and global styles

## Conventions
- JavaScript/JSX only.
- Firestore is primary persistent store; localStorage for non-sensitive UI state.
- DSA modules are pure and reusable; business integration happens in DataContext/pages.
- All assessed DSA logic is in `src/dsa/` and used by real features/visualizers.
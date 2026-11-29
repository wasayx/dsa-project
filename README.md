# StockSphere - Intelligent Inventory & E-Commerce Management System

StockSphere is a production-quality inventory and e-commerce management platform built with React, Vite, JavaScript, Firebase Authentication, and Cloud Firestore. It combines real business workflows (products, inventory, orders, suppliers, customers, warehouses, analytics) with custom Data Structures and Algorithms implementations used directly in application features and an interactive DSA Laboratory.

## 1. Project Introduction

StockSphere helps businesses manage inventory operations end-to-end: catalog management, stock movements, order processing, supplier/customer records, warehouse network analysis, and analytics. It is also designed as a Data Structures & Business Applications capstone project, where core DSA implementations are original, visible, and demonstrable.

## 2. Business Problem

Small and medium businesses often track inventory, orders, and supplier data across disconnected tools. This causes stock inconsistencies, delayed order processing, poor visibility into low-stock risks, and weak operational decision-making. StockSphere centralizes these workflows in one role-based system with auditable transactions and algorithm-backed operational tools.

## 3. Project Objectives

- Build a complete inventory and e-commerce management web application.
- Use Firebase Authentication and Cloud Firestore as the only Firebase backend services.
- Implement custom DSA structures/algorithms in JavaScript and integrate them into real features.
- Provide an interactive DSA Laboratory for academic demonstration and viva preparation.
- Deliver a polished, responsive, role-aware SaaS UI.

## 4. Technology Stack

- **Frontend:** React 19, Vite, JavaScript (JSX), Tailwind CSS v4, React Router, Lucide React, Recharts
- **Backend/DB:** Firebase Authentication, Cloud Firestore
- **Local Persistence:** Browser `localStorage` (UI preferences, sidebar state, non-sensitive cache/drafts)
- **Utilities:** date-fns, clsx

**Firebase constraints honored:** Only Authentication + Firestore. No Storage, Hosting, Functions, Realtime Database, or Blaze-dependent services.

## 5. System Architecture

```text
src/
  assets/
  components/
    common/        # Reusable UI: Button, Card, Table, Modal, etc.
    layout/        # App shell, sidebar, topbar
    dashboard/
    products/
    inventory/
    orders/
    dsa/
  pages/           # Route pages by module
  dsa/             # Custom DSA implementations (academic core)
    linear/        # LinkedList, DoublyLinkedList, Stack, Queue
    trees/         # BST, AVLTree
    heaps/         # MinHeap, MaxHeap
    graphs/        # Graph, Dijkstra
    algorithms/    # Searching, Sorting, Recursion
    benchmarks/    # Benchmark utilities
  firebase/        # Firebase config, auth, firestore helpers
  services/        # Service layer (extensible)
  hooks/
  context/         # AuthContext, DataContext, ToastContext
  utils/           # constants, storage, csv, seed
  styles/
```

## 6. Firebase Configuration

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication > Sign-in method > Email/Password**.
3. Create a **Cloud Firestore** database (Spark plan is sufficient).
4. Register a Web App and copy the config values.
5. Create `.env` from `.env.example`:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_APP_ID=your_app_id
```

6. Apply `firestore.rules` in Firebase Console > Firestore > Rules.
7. Create indexes from `firestore.indexes.json` if prompted by Firestore.
8. Restart the dev server after editing `.env`.

## 7. Authentication Workflow

- **Signup:** Creates Firebase Auth user and a Firestore `users/{uid}` profile with default role `STAFF`.
- **Login:** Email/password sign-in via Firebase Auth.
- **Forgot Password:** Sends Firebase password reset email.
- **Protected Routes:** `ProtectedRoute` checks auth state and role.
- **Roles:** `ADMIN`, `MANAGER`, `STAFF`.
- **Role Management:** Admin can update roles in User Management UI; Firestore rules enforce admin-only role updates.

### Initial Admin Provisioning

Because signup defaults to STAFF and rules prevent self-promotion:
1. Create the first user through Signup.
2. In Firebase Console > Firestore, open `users/{uid}` and set `role` to `ADMIN` for that trusted initial user.
3. After that, the ADMIN can manage roles from the in-app User Management page.

## 8. Firestore Database Architecture

Collections:

- **users**: `uid, name, email, role, status, createdAt, updatedAt`
- **products**: `name, sku, barcode, description, categoryId, supplierId, warehouseId, costPrice, sellingPrice, quantity, minimumStock, unit, imageUrl, status, createdAt, updatedAt`
- **categories**: `name, description, createdAt`
- **orders**: `orderNumber, customerId, items, subtotal, discount, tax, total, status, paymentStatus, priority, createdAt, updatedAt`
- **customers**: `name, email, phone, address, createdAt`
- **suppliers**: `name, email, phone, address, contactPerson, createdAt`
- **warehouses**: `name, location, capacity, status, connections, createdAt`
- **transactions**: `productId, type, quantity, previousQuantity, newQuantity, reason, userId, createdAt`
- **notifications**: `title, message, type, read, createdAt`

Consistency: inventory adjustments and order stock deductions/restocks use Firestore `runTransaction` to update product quantities and create transaction records atomically.

## 9. Application Modules

- **Dashboard:** KPIs, sales trend, inventory distribution, recent orders/transactions, top products, date range filter.
- **Products:** CRUD, SKU generation, barcode, category/supplier/warehouse assignment, pricing, min stock, search/filter/sort/pagination, bulk actions.
- **Categories:** CRUD and product counts.
- **Inventory:** Stock in/out/adjust/transfer, undo via Stack, valuation, stock status.
- **Stock Movements:** Transaction history with Doubly Linked List forward/backward traversal.
- **Low Stock Alerts:** Min-Heap prioritized restock list.
- **Orders:** Create multi-item orders, stock checks, tax/discount, FIFO Queue, status workflow, cancel/return with restock, printable invoice.
- **Customers/Suppliers:** CRUD, profiles, purchase/supply context.
- **Warehouses:** CRUD, capacity, stock allocation.
- **Warehouse Network:** Graph visualization, BFS, DFS, Dijkstra shortest path.
- **Reports & Analytics:** Inventory/sales/low-stock/supplier/warehouse/transaction reports, CSV export, charts; report sorting uses custom Merge Sort.
- **DSA Laboratory:** Interactive visualizers for all required structures/algorithms.
- **Admin:** User management, settings, profile.

## 10. DSA Implementations

All implemented manually in `src/dsa/`:

| Module | Implementation | Key Methods |
|---|---|---|
| Linear | `SinglyLinkedList` | append, prepend, insertAt, delete, search, traverse, display, size |
| Linear | `DoublyLinkedList` | insertAtBeginning, insertAtEnd, delete, traverseForward, traverseBackward |
| Linear | `Stack` | push, pop, peek, isEmpty, size |
| Linear | `Queue` | enqueue, dequeue, front, isEmpty, size |
| Trees | `BinarySearchTree` | insert, search, delete, inorder, preorder, postorder |
| Trees | `AVLTree` | insert, delete, search, getHeight, getBalance, rotateLeft, rotateRight, inorder |
| Heaps | `MinHeap` | insert, extractMin, peek, heapifyUp, heapifyDown, buildHeap |
| Heaps | `MaxHeap` | insert, extractMax, peek, heapifyUp, heapifyDown, buildHeap |
| Graphs | `Graph` | addVertex, addEdge, removeVertex, removeEdge, getNeighbors, BFS, DFS |
| Graphs | `dijkstra` | shortest path + path reconstruction |
| Algorithms | `Searching` | linearSearch, binarySearch, recursiveBinarySearch |
| Algorithms | `Sorting` | bubbleSort, selectionSort, insertionSort, mergeSort, quickSort |
| Algorithms | `Recursion` | recursiveFactorial, factorialSteps, recursiveDFS |
| Benchmarks | `Benchmark` | generateDataset, benchmarkSorting, benchmarkSearching |

## 11. DSA-to-Business Feature Mapping

- **Singly Linked List:** Product catalog in-memory structure (`DataContext.dsa.productList`), synchronized on product CRUD.
- **Doubly Linked List:** Transaction history navigation (Stock Movements forward/backward traversal).
- **Stack:** Inventory undo. Each adjustment pushes an undo action; Undo pops and restores previous quantity in Firestore via transaction.
- **Queue:** FIFO order processing queue for pending/processing orders; enqueue on create, dequeue/front behavior demonstrated in Order/Queue visualizer.
- **BST:** Product indexing/search by name key.
- **AVL Tree:** Balanced product index by SKU/ID with LL/RR/LR/RL rotations.
- **Min-Heap:** Low-stock prioritization (Low Stock Alerts).
- **Max-Heap:** Highest inventory value/top-selling proxy prioritization in Heap visualizer; sales-based max heap in DataContext.
- **Graph + BFS/DFS/Dijkstra:** Warehouse network connectivity and shortest route.
- **Sorting/Searching:** Report sorting uses custom Merge Sort; DSA Lab compares algorithms and benchmarks.
- **Recursion:** Factorial, recursive binary search, recursive traversals.

## 12. Algorithm Time and Space Complexities

| Algorithm / Structure | Time | Space |
|---|---|---|
| Singly Linked List insert/search/delete | O(1) prepend, O(n) search/delete/insertAt | O(n) |
| Doubly Linked List insert/delete | O(1) at ends, O(n) search/delete by value | O(n) |
| Stack push/pop/peek | O(1) | O(n) |
| Queue enqueue/dequeue/front | O(1) amortized | O(n) |
| BST insert/search/delete | Avg O(log n), Worst O(n) | O(n) |
| AVL insert/search/delete | O(log n) | O(n) |
| Heap insert/extract/heapify | O(log n), buildHeap O(n) | O(n) |
| BFS / DFS | O(V + E) | O(V) |
| Dijkstra (array min selection) | O(V²) | O(V) |
| Linear Search | O(n) | O(1) |
| Binary Search | O(log n) | O(1) |
| Bubble / Selection / Insertion Sort | O(n²) | O(1) |
| Merge Sort | O(n log n) | O(n) |
| Quick Sort | Avg O(n log n), Worst O(n²) | O(log n) avg |

## 13. Installation Instructions

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# fill Firebase values

# 3. Run dev server
npm run dev
```

## 14. Environment Configuration

Required `.env` variables:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

Never commit real credentials. `.env` is ignored by git.

## 15. Development Commands

```bash
npm run dev      # Start Vite dev server
npm run build    # Production build
npm run preview  # Preview production build
npm run lint     # ESLint (optional)
```

## 16. Demo Instructions

1. Configure Firebase and start app.
2. Sign up a user (becomes STAFF). Promote first admin in Firestore Console as described above.
3. Login as ADMIN.
4. Go to **Settings > Seed Demo Data** to populate Firestore.
5. Explore modules: Products, Inventory, Orders, Warehouse Network, Reports.
6. Open **DSA Laboratory** to demonstrate each structure/algorithm interactively.
7. Run **Benchmarking** to compare sorting/searching on 100/1,000/10,000 datasets.

## 17. GitHub Repository Information

- Repository: `<ADD_GITHUB_REPO_URL>`
- Branch: `<ADD_BRANCH>`
- Issues/Project Board: `<ADD_LINKS>`

## 18. Group Member Credits

| Name | Roll No | Responsibility | Viva DSA Module |
|---|---|---|---|
| `<Member 1>` | `<Roll>` | `<Responsibility>` | `<Module>` |
| `<Member 2>` | `<Roll>` | `<Responsibility>` | `<Module>` |
| `<Member 3>` | `<Roll>` | `<Responsibility>` | `<Module>` |
| `<Member 4>` | `<Roll>` | `<Responsibility>` | `<Module>` |

## Viva Preparation Notes

- **Linked List:** Explain node pointers, traversal, insertion/deletion cases, and how product catalog syncs on CRUD.
- **Stack:** Explain LIFO and undo flow: push on adjustment, pop on undo, Firestore transaction restores previous quantity.
- **Queue:** Explain FIFO and order lifecycle; enqueue on create, dequeue/processing behavior.
- **BST/AVL:** Explain ordering invariant, traversals, AVL balance factor, and all four rotations (LL, RR, LR, RL).
- **Heaps:** Explain heap property, heapifyUp/heapifyDown, buildHeap, and low-stock/highest-priority use cases.
- **Graph/Dijkstra:** Explain adjacency list, BFS/DFS traversal order, Dijkstra relaxation, and path reconstruction.
- **Sorting/Searching:** Explain comparisons/swaps, best/avg/worst complexity, and benchmark methodology (independent dataset copies, `performance.now()`).
- **Recursion:** Explain base case/recursive case using factorial and recursive search/traversals.

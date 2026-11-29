# StockSphere - Product Requirements Document (PRD)

## 1. Document Overview
- **Product Name:** StockSphere
- **Type:** Inventory & E-Commerce Management System (Web App)
- **Version:** 1.0
- **Date:** 2026
- **Stack:** React, Vite, JavaScript, Firebase Authentication, Cloud Firestore

## 2. Purpose
StockSphere provides businesses with a single platform to manage products, inventory, orders, customers, suppliers, warehouses, and analytics. It also serves as a Data Structures & Business Applications capstone by implementing custom DSA structures and integrating them into real workflows.

## 3. Goals
- Deliver a production-quality, role-based inventory management application.
- Use only Firebase Authentication and Cloud Firestore (Spark-plan compatible).
- Implement custom DSA structures/algorithms manually in JavaScript.
- Provide an interactive DSA Laboratory for demonstration and viva.
- Maintain data consistency for inventory and order operations.

## 4. Target Users & Roles
| Role | Access |
|---|---|
| ADMIN | Full system access, user/role management, all modules, analytics, DSA Lab |
| MANAGER | Products, inventory, suppliers, orders, analytics, DSA Lab |
| STAFF | View products/inventory, process orders, create inventory transactions, view relevant info |

## 5. Functional Requirements

### 5.1 Authentication
- Email/password signup, login, logout.
- Forgot password via Firebase reset email.
- Protected routes and role-based access.
- User profiles stored in Firestore with role/status.

### 5.2 Dashboard
- KPIs: total products, inventory value, stock qty, low/out of stock, orders, pending/completed, customers, suppliers, revenue.
- Charts: sales trend, inventory distribution.
- Lists: recent orders, recent transactions, top-selling products.
- Date-range filter.

### 5.3 Product Management
- CRUD products with SKU, barcode, category, supplier, warehouse, pricing, quantity, min stock, unit, image URL, status.
- Search, filter, sort, pagination, bulk operations.
- DSA integration: Linked List, BST, AVL.

### 5.4 Inventory Management
- Stock in/out/adjustment/transfer.
- Transaction history, low/out stock alerts, valuation.
- Undo last inventory change (Stack).
- Firestore transaction consistency; prevent negative stock.

### 5.5 Orders & Invoices
- Create orders with multiple items, customer, discount, tax, total.
- Stock availability check and stock deduction.
- Status workflow: Pending → Processing → Shipped → Delivered; Cancelled/Returned with restock.
- FIFO Queue for processing.
- Printable invoices.

### 5.6 Customers & Suppliers
- CRUD, profiles, purchase/supply context.

### 5.7 Warehouses & Network
- CRUD warehouses, capacity, allocation.
- Graph-based connections, BFS, DFS, Dijkstra shortest path.

### 5.8 Reports & Analytics
- Inventory, sales, order, low-stock, supplier, warehouse, transaction reports.
- CSV export (browser-generated).
- Custom sorting/searching used in report processing.

### 5.9 DSA Laboratory
- Interactive visualizers for Linked List, Stack, Queue, BST, AVL, Heap, Graph, Sorting/Searching, Benchmarking.
- Uses actual custom implementations.
- Shows time/space complexity.

## 6. Non-Functional Requirements
- **Security:** Firestore rules, no self-promotion, role checks, input validation.
- **Performance:** Responsive UI, efficient rendering, benchmark datasets 100/1k/10k where practical.
- **Reliability:** Firestore transaction/batch for consistency, graceful error handling.
- **Usability:** Clean SaaS UI, responsive design, loading/empty/error states, toasts, confirmations.
- **Maintainability:** Modular folder structure, reusable components, separated DSA modules.

## 7. Constraints
- Firebase only: Auth + Firestore. No Storage/Functions/Hosting/RTDB.
- JavaScript/JSX only (no TypeScript).
- No browser alert/confirm/prompt for core UX (except limited safe dev confirmations where used).
- No hardcoded credentials.

## 8. Success Criteria
- App builds and runs with Firebase config.
- All core modules functional.
- DSA implementations original and integrated.
- Visualizers demonstrate real algorithm behavior.
- Role-based access and Firestore rules enforced.
- Production build passes.
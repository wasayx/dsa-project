# StockSphere User Guide

## 1. Sign In / Sign Up
- Create an account on Signup (default role: STAFF).
- Login with email/password.
- Use Forgot Password for Firebase reset email.

## 2. Roles
- **ADMIN:** Full access, user management, seed data.
- **MANAGER:** Manage products, inventory, suppliers, orders, analytics.
- **STAFF:** View products/inventory, process orders, create inventory transactions.

## 3. Dashboard
View KPIs, charts, recent orders/transactions, and top products. Use date filter for range.

## 4. Products
- Add/Edit/Delete products (Manager/Admin).
- Search, filter by category/status, sort, paginate.
- Bulk activate/deactivate/delete.

## 5. Inventory
- Stock In/Out/Adjustment/Transfer.
- Undo last adjustment (Stack-based undo).
- View stock status and inventory value.

## 6. Stock Movements & Low Stock
- Stock Movements shows transaction history (forward/backward traversal).
- Low Stock Alerts prioritizes restock using Min-Heap.

## 7. Orders & Invoices
- Create order, select customer, add items, apply discount/tax.
- Stock is checked and deducted on creation.
- Advance status: Pending → Processing → Shipped → Delivered.
- Cancel/Return restocks inventory.
- Print invoice from order/invoice view.

## 8. Warehouses & Network
- Manage warehouses.
- Add connections and run BFS/DFS/Dijkstra in Warehouse Network.

## 9. Reports & Analytics
- View/export CSV reports.
- Sales and inventory analytics charts.

## 10. DSA Laboratory
Interactive visualizers for all required DSA structures and algorithms. Use for demonstration/viva.

## 11. Admin
- User Management: update roles (Admin only).
- Settings: local preferences, seed demo data (Admin).
- Profile: view account info.
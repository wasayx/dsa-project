import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { DataProvider } from './context/DataContext.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import Layout from './components/layout/Layout.jsx';

import Login from './pages/auth/Login.jsx';
import Signup from './pages/auth/Signup.jsx';
import ForgotPassword from './pages/auth/ForgotPassword.jsx';
import Setup from './pages/auth/Setup.jsx';
import Unauthorized from './pages/auth/Unauthorized.jsx';

import Dashboard from './pages/dashboard/Dashboard.jsx';
import Products from './pages/products/Products.jsx';
import Categories from './pages/products/Categories.jsx';
import Inventory from './pages/inventory/Inventory.jsx';
import StockMovements from './pages/inventory/StockMovements.jsx';
import LowStock from './pages/inventory/LowStock.jsx';
import Orders from './pages/orders/Orders.jsx';
import Invoices from './pages/orders/Invoices.jsx';
import Customers from './pages/customers/Customers.jsx';
import Suppliers from './pages/suppliers/Suppliers.jsx';
import Warehouses from './pages/warehouses/Warehouses.jsx';
import WarehouseNetwork from './pages/warehouses/WarehouseNetwork.jsx';
import Reports from './pages/analytics/Reports.jsx';
import SalesAnalytics from './pages/analytics/SalesAnalytics.jsx';
import InventoryAnalytics from './pages/analytics/InventoryAnalytics.jsx';
import DSALab from './pages/dsa/DSALab.jsx';
import LinkedListViz from './pages/dsa/LinkedListViz.jsx';
import StackViz from './pages/dsa/StackViz.jsx';
import QueueViz from './pages/dsa/QueueViz.jsx';
import BSTViz from './pages/dsa/BSTViz.jsx';
import AVLViz from './pages/dsa/AVLViz.jsx';
import HeapViz from './pages/dsa/HeapViz.jsx';
import GraphViz from './pages/dsa/GraphViz.jsx';
import SortingSearchingViz from './pages/dsa/SortingSearchingViz.jsx';
import Benchmarking from './pages/dsa/Benchmarking.jsx';
import UserManagement from './pages/admin/UserManagement.jsx';
import Settings from './pages/admin/Settings.jsx';
import Profile from './pages/admin/Profile.jsx';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/setup" element={<Setup />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/products" element={<Products />} />
          <Route element={<ProtectedRoute roles={['ADMIN', 'MANAGER']} />}>
            <Route path="/categories" element={<Categories />} />
          </Route>
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/stock-movements" element={<StockMovements />} />
          <Route path="/low-stock" element={<LowStock />} />

          <Route path="/orders" element={<Orders />} />
          <Route element={<ProtectedRoute roles={['ADMIN', 'MANAGER']} />}>
            <Route path="/customers" element={<Customers />} />
          </Route>
          <Route path="/invoices" element={<Invoices />} />

          <Route element={<ProtectedRoute roles={['ADMIN', 'MANAGER']} />}>
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/warehouses" element={<Warehouses />} />
            <Route path="/warehouse-network" element={<WarehouseNetwork />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/sales-analytics" element={<SalesAnalytics />} />
            <Route path="/inventory-analytics" element={<InventoryAnalytics />} />
          </Route>

          <Route path="/dsa" element={<DSALab />} />
          <Route path="/dsa/linked-list" element={<LinkedListViz />} />
          <Route path="/dsa/stack" element={<StackViz />} />
          <Route path="/dsa/queue" element={<QueueViz />} />
          <Route path="/dsa/bst" element={<BSTViz />} />
          <Route path="/dsa/avl" element={<AVLViz />} />
          <Route path="/dsa/heap" element={<HeapViz />} />
          <Route path="/dsa/graph" element={<GraphViz />} />
          <Route path="/dsa/sorting-searching" element={<SortingSearchingViz />} />
          <Route path="/dsa/benchmarking" element={<Benchmarking />} />

          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="/users" element={<UserManagement />} />
          </Route>
          <Route path="/settings" element={<Settings />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <DataProvider>
            <AppRoutes />
          </DataProvider>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

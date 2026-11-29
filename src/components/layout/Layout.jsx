import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useMemo, useState } from 'react';
import {
  LayoutDashboard, Package, Boxes, ArrowLeftRight, AlertTriangle, ShoppingCart, Users, FileText,
  Truck, Warehouse, Network, BarChart3, TrendingUp, PieChart, FlaskConical, ListTree, Layers, GitBranch,
  Binary, ArrowUpDown, SearchCode, Gauge, UserCog, Settings, User, LogOut, Menu, X, Bell, ChevronDown, Boxes as BoxesIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useData } from '../../context/DataContext.jsx';
import { storageGet, storageSet } from '../../utils/storage.js';
import { cn } from '../../utils/constants.js';

const navSections = [
  { label: 'Overview', items: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN','MANAGER','STAFF'] },
  ]},
  { label: 'Inventory', items: [
    { to: '/products', label: 'Products', icon: Package, roles: ['ADMIN','MANAGER','STAFF'] },
    { to: '/categories', label: 'Categories', icon: Boxes, roles: ['ADMIN','MANAGER'] },
    { to: '/inventory', label: 'Inventory', icon: BoxesIcon, roles: ['ADMIN','MANAGER','STAFF'] },
    { to: '/stock-movements', label: 'Stock Movements', icon: ArrowLeftRight, roles: ['ADMIN','MANAGER','STAFF'] },
    { to: '/low-stock', label: 'Low Stock Alerts', icon: AlertTriangle, roles: ['ADMIN','MANAGER','STAFF'] },
  ]},
  { label: 'Sales', items: [
    { to: '/orders', label: 'Orders', icon: ShoppingCart, roles: ['ADMIN','MANAGER','STAFF'] },
    { to: '/customers', label: 'Customers', icon: Users, roles: ['ADMIN','MANAGER'] },
    { to: '/invoices', label: 'Invoices', icon: FileText, roles: ['ADMIN','MANAGER','STAFF'] },
  ]},
  { label: 'Supply Chain', items: [
    { to: '/suppliers', label: 'Suppliers', icon: Truck, roles: ['ADMIN','MANAGER'] },
    { to: '/warehouses', label: 'Warehouses', icon: Warehouse, roles: ['ADMIN','MANAGER'] },
    { to: '/warehouse-network', label: 'Warehouse Network', icon: Network, roles: ['ADMIN','MANAGER'] },
  ]},
  { label: 'Analytics', items: [
    { to: '/reports', label: 'Reports', icon: BarChart3, roles: ['ADMIN','MANAGER'] },
    { to: '/sales-analytics', label: 'Sales Analytics', icon: TrendingUp, roles: ['ADMIN','MANAGER'] },
    { to: '/inventory-analytics', label: 'Inventory Analytics', icon: PieChart, roles: ['ADMIN','MANAGER'] },
  ]},
  { label: 'Data Structures', items: [
    { to: '/dsa', label: 'DSA Laboratory', icon: FlaskConical, roles: ['ADMIN','MANAGER','STAFF'] },
    { to: '/dsa/linked-list', label: 'Linked List', icon: ListTree, roles: ['ADMIN','MANAGER','STAFF'] },
    { to: '/dsa/stack', label: 'Stack', icon: Layers, roles: ['ADMIN','MANAGER','STAFF'] },
    { to: '/dsa/queue', label: 'Queue', icon: ArrowLeftRight, roles: ['ADMIN','MANAGER','STAFF'] },
    { to: '/dsa/bst', label: 'BST', icon: GitBranch, roles: ['ADMIN','MANAGER','STAFF'] },
    { to: '/dsa/avl', label: 'AVL Tree', icon: Binary, roles: ['ADMIN','MANAGER','STAFF'] },
    { to: '/dsa/heap', label: 'Heap', icon: ArrowUpDown, roles: ['ADMIN','MANAGER','STAFF'] },
    { to: '/dsa/graph', label: 'Graph', icon: Network, roles: ['ADMIN','MANAGER','STAFF'] },
    { to: '/dsa/sorting-searching', label: 'Sorting & Searching', icon: SearchCode, roles: ['ADMIN','MANAGER','STAFF'] },
    { to: '/dsa/benchmarking', label: 'Benchmarking', icon: Gauge, roles: ['ADMIN','MANAGER','STAFF'] },
  ]},
  { label: 'Administration', items: [
    { to: '/users', label: 'User Management', icon: UserCog, roles: ['ADMIN'] },
    { to: '/settings', label: 'Settings', icon: Settings, roles: ['ADMIN','MANAGER','STAFF'] },
    { to: '/profile', label: 'Profile', icon: User, roles: ['ADMIN','MANAGER','STAFF'] },
  ]},
];

export default function Layout() {
  const { profile, logout } = useAuth();
  const { notifications, updateRecord } = useData();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => storageGet('sidebar-collapsed', false));
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const role = profile?.role || 'STAFF';
  const filteredSections = useMemo(() => navSections.map((s) => ({
    ...s,
    items: s.items.filter((i) => i.roles.includes(role)),
  })).filter((s) => s.items.length > 0), [role]);

  const unread = notifications.filter((n) => !n.read).length;
  const recentNotifs = notifications.slice(0, 8);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    storageSet('sidebar-collapsed', next);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const markRead = async (n) => {
    if (!n.read) {
      try { await updateRecord('notifications', n.id, { read: true }); } catch { /* ignore */ }
    }
  };

  const breadcrumbs = location.pathname.split('/').filter(Boolean).map((s) => s.replace(/-/g, ' '));

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white font-bold text-sm">S</div>
        {!collapsed && <span className="text-lg font-bold tracking-tight text-slate-900">StockSphere</span>}
        <button className="ml-auto rounded-md p-1 text-slate-400 hover:bg-slate-100 lg:hidden" onClick={() => setMobileOpen(false)}><X className="h-5 w-5" /></button>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {filteredSections.map((section) => (
          <div key={section.label} className="mb-5">
            {!collapsed && <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{section.label}</p>}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) => cn(
                      'flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
                      isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon className="h-4.5 w-4.5 shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-slate-200 p-3">
        <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600">
          <LogOut className="h-4.5 w-4.5" /> {!collapsed && 'Logout'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile overlay */}
      {mobileOpen && <div className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden" onClick={() => setMobileOpen(false)} />}
      {/* Sidebar */}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-50 border-r border-slate-200 bg-white transition-all duration-200 lg:translate-x-0',
        mobileOpen ? 'translate-x-0' : '-translate-x-full',
        collapsed ? 'w-[72px]' : 'w-64'
      )}>
        {SidebarContent}
      </aside>

      <div className={cn('transition-all duration-200', collapsed ? 'lg:pl-[72px]' : 'lg:pl-64')}>
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 no-print">
          <button className="rounded-md p-2 text-slate-500 hover:bg-slate-100 lg:hidden" onClick={() => setMobileOpen(true)}><Menu className="h-5 w-5" /></button>
          <button className="hidden rounded-md p-2 text-slate-500 hover:bg-slate-100 lg:inline-flex" onClick={toggleCollapsed} title="Toggle sidebar">
            <Menu className="h-5 w-5" />
          </button>
          <div className="hidden sm:block text-sm text-slate-400 capitalize">{breadcrumbs.join(' / ') || 'dashboard'}</div>
          <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <button onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }} className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                <Bell className="h-5 w-5" />
                {unread > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unread > 9 ? '9+' : unread}</span>}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-lg">
                  <div className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-800">Notifications</div>
                  <div className="max-h-80 overflow-y-auto">
                    {recentNotifs.length === 0 && <div className="px-4 py-6 text-center text-sm text-slate-500">No notifications</div>}
                    {recentNotifs.map((n) => (
                      <button key={n.id} onClick={() => markRead(n)} className={cn('w-full text-left px-4 py-3 border-b border-slate-50 hover:bg-slate-50', !n.read && 'bg-blue-50/30')}>
                        <div className="text-sm font-medium text-slate-800">{n.title}</div>
                        <div className="text-xs text-slate-500 line-clamp-2">{n.message}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="relative">
              <button onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-100">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
                  {(profile?.name || 'U').charAt(0).toUpperCase()}
                </div>
                <div className="hidden text-left sm:block">
                  <div className="text-sm font-medium text-slate-800 leading-tight">{profile?.name || 'User'}</div>
                  <div className="text-[11px] text-slate-500">{profile?.role}</div>
                </div>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                  <button onClick={() => { setProfileOpen(false); navigate('/profile'); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"><User className="h-4 w-4" />Profile</button>
                  <button onClick={() => { setProfileOpen(false); navigate('/settings'); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"><Settings className="h-4 w-4" />Settings</button>
                  <hr className="my-1 border-slate-100" />
                  <button onClick={handleLogout} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" />Logout</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

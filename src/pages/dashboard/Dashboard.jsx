import { useMemo, useState } from 'react';
import { Package, DollarSign, Boxes, AlertTriangle, ShoppingCart, Clock, CheckCircle2, Users, Truck, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import PageHeader from '../../components/common/PageHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card.jsx';
import Table from '../../components/common/Table.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import { PageSkeleton } from '../../components/common/LoadingSkeleton.jsx';
import { useData } from '../../context/DataContext.jsx';
import { formatCurrency, formatDate, formatDateShort } from '../../utils/constants.js';

const COLORS = ['#2563eb', '#16a34a', '#d97706', '#dc2626', '#7c3aed', '#0891b2'];

export default function Dashboard() {
  const { products, orders, customers, suppliers, transactions, loading } = useData();
  const [range, setRange] = useState('30');

  const now = Date.now();
  const cutoff = range === 'all' ? 0 : now - Number(range) * 24 * 60 * 60 * 1000;
  const inRange = (d) => {
    if (!cutoff) return true;
    const t = d?.toMillis?.() || new Date(d || 0).getTime();
    return t >= cutoff;
  };

  const filteredOrders = useMemo(() => orders.filter((o) => inRange(o.createdAt)), [orders, range]);
  const filteredTx = useMemo(() => transactions.filter((t) => inRange(t.createdAt)), [transactions, range]);

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const totalStockQty = products.reduce((s, p) => s + Number(p.quantity || 0), 0);
    const inventoryValue = products.reduce((s, p) => s + Number(p.quantity || 0) * Number(p.costPrice || 0), 0);
    const lowStock = products.filter((p) => Number(p.quantity || 0) > 0 && Number(p.quantity || 0) <= Number(p.minimumStock || 0)).length;
    const outOfStock = products.filter((p) => Number(p.quantity || 0) <= 0).length;
    const pendingOrders = filteredOrders.filter((o) => o.status === 'Pending').length;
    const completedOrders = filteredOrders.filter((o) => o.status === 'Delivered').length;
    const revenue = filteredOrders.filter((o) => !['Cancelled', 'Returned'].includes(o.status)).reduce((s, o) => s + Number(o.total || 0), 0);
    return { totalProducts, totalStockQty, inventoryValue, lowStock, outOfStock, totalOrders: filteredOrders.length, pendingOrders, completedOrders, revenue };
  }, [products, filteredOrders]);

  const salesTrend = useMemo(() => {
    const map = {};
    filteredOrders.filter((o) => !['Cancelled', 'Returned'].includes(o.status)).forEach((o) => {
      const d = o.createdAt?.toDate ? o.createdAt.toDate() : new Date(o.createdAt || Date.now());
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      map[key] = (map[key] || 0) + Number(o.total || 0);
    });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b)).slice(-14).map(([date, total]) => ({ date: date.slice(5), total }));
  }, [filteredOrders]);

  const inventoryDist = useMemo(() => {
    const byCat = {};
    products.forEach((p) => {
      const k = p.categoryName || 'Uncategorized';
      byCat[k] = (byCat[k] || 0) + Number(p.quantity || 0);
    });
    return Object.entries(byCat).map(([name, value]) => ({ name, value })).sort((a,b)=>b.value-a.value).slice(0,6);
  }, [products]);

  const topSelling = useMemo(() => {
    const sales = {};
    filteredOrders.filter((o) => !['Cancelled','Returned'].includes(o.status)).forEach((o) => {
      (o.items || []).forEach((it) => {
        const k = it.productId || it.name;
        if (!sales[k]) sales[k] = { name: it.name || k, quantity: 0, revenue: 0 };
        sales[k].quantity += Number(it.quantity || 0);
        sales[k].revenue += Number(it.quantity || 0) * Number(it.price || 0);
      });
    });
    return Object.values(sales).sort((a, b) => b.quantity - a.quantity).slice(0, 5);
  }, [filteredOrders]);

  if (loading) return <PageSkeleton />;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Dashboard"
        description="Business overview and operational metrics."
        actions={
          <select value={range} onChange={(e) => setRange(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="all">All time</option>
          </select>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Total Products" value={stats.totalProducts} icon={Package} tone="blue" />
        <StatCard title="Inventory Value" value={formatCurrency(stats.inventoryValue)} subtitle={`${stats.totalStockQty} units`} icon={DollarSign} tone="green" />
        <StatCard title="Low / Out of Stock" value={`${stats.lowStock} / ${stats.outOfStock}`} icon={AlertTriangle} tone="amber" />
        <StatCard title="Orders" value={stats.totalOrders} subtitle={`${stats.pendingOrders} pending, ${stats.completedOrders} delivered`} icon={ShoppingCart} tone="purple" />
        <StatCard title="Revenue" value={formatCurrency(stats.revenue)} subtitle={`${customers.length} customers`} icon={TrendingUp} tone="green" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader><CardTitle>Sales Trend</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrend}>
                <defs><linearGradient id="revG" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/><stop offset="95%" stopColor="#2563eb" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Area type="monotone" dataKey="total" stroke="#2563eb" fill="url(#revG)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Inventory Distribution</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={inventoryDist} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                  {inventoryDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-2 flex flex-wrap gap-2 justify-center">
              {inventoryDist.map((d, i) => <span key={d.name} className="text-xs text-slate-500"><span className="inline-block h-2 w-2 rounded-full mr-1" style={{ background: COLORS[i % COLORS.length] }} />{d.name}</span>)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Recent Orders</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table
              columns={[
                { header: 'Order', render: (r) => <span className="font-medium text-slate-900">{r.orderNumber || r.id.slice(0,8)}</span> },
                { header: 'Customer', render: (r) => r.customerName || '—' },
                { header: 'Total', render: (r) => formatCurrency(r.total) },
                { header: 'Status', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
              ]}
              rows={filteredOrders.slice(0, 5)}
              empty="No orders yet."
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Top Selling Products</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table
              columns={[
                { header: 'Product', render: (r) => <span className="font-medium text-slate-900">{r.name}</span> },
                { header: 'Qty Sold', key: 'quantity' },
                { header: 'Revenue', render: (r) => formatCurrency(r.revenue) },
              ]}
              rows={topSelling}
              empty="No sales data yet."
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Recent Transactions</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table
            columns={[
              { header: 'Product', render: (r) => r.productName || r.productId },
              { header: 'Type', render: (r) => <Badge tone={r.type?.includes('In') || r.type === 'Order Restock' ? 'green' : r.type?.includes('Out') || r.type === 'Order Deduction' ? 'amber' : 'slate'}>{r.type}</Badge> },
              { header: 'Qty', key: 'quantity' },
              { header: 'Before → After', render: (r) => `${r.previousQuantity} → ${r.newQuantity}` },
              { header: 'Date', render: (r) => formatDate(r.createdAt) },
            ]}
            rows={filteredTx.slice(0, 8)}
            empty="No transactions yet."
          />
        </CardContent>
      </Card>
    </div>
  );
}

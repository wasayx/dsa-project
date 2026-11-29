import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import PageHeader from '../../components/common/PageHeader.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card.jsx';
import { useData } from '../../context/DataContext.jsx';
import { formatCurrency } from '../../utils/constants.js';

export default function SalesAnalytics() {
  const { orders } = useData();
  const valid = orders.filter((o) => !['Cancelled'].includes(o.status));

  const byMonth = useMemo(() => {
    const map = {};
    valid.forEach((o) => {
      const d = o.createdAt?.toDate ? o.createdAt.toDate() : new Date(o.createdAt || Date.now());
      const k = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
      map[k] = (map[k] || 0) + Number(o.total || 0);
    });
    return Object.entries(map).sort(([a],[b])=>a.localeCompare(b)).map(([month, revenue]) => ({ month, revenue }));
  }, [orders]);

  const byStatus = useMemo(() => {
    const map = {};
    orders.forEach((o) => { map[o.status] = (map[o.status] || 0) + 1; });
    return Object.entries(map).map(([status, count]) => ({ status, count }));
  }, [orders]);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Sales Analytics" description="Revenue trends and order performance." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card><CardHeader><CardTitle>Revenue by Month</CardTitle></CardHeader><CardContent className="h-72"><ResponsiveContainer width="100%" height="100%"><LineChart data={byMonth}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="month" tick={{fontSize:12}} /><YAxis tick={{fontSize:12}} /><Tooltip formatter={(v)=>formatCurrency(v)} /><Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} /></LineChart></ResponsiveContainer></CardContent></Card>
        <Card><CardHeader><CardTitle>Orders by Status</CardTitle></CardHeader><CardContent className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={byStatus}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="status" tick={{fontSize:12}} /><YAxis tick={{fontSize:12}} /><Tooltip /><Bar dataKey="count" fill="#2563eb" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer></CardContent></Card>
      </div>
    </div>
  );
}

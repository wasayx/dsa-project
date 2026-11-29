import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import PageHeader from '../../components/common/PageHeader.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card.jsx';
import { useData } from '../../context/DataContext.jsx';
import { formatCurrency } from '../../utils/constants.js';

const COLORS = ['#2563eb','#16a34a','#d97706','#dc2626','#7c3aed','#0891b2','#64748b'];

export default function InventoryAnalytics() {
  const { products } = useData();

  const valueByCategory = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      const k = p.categoryName || 'Uncategorized';
      map[k] = (map[k] || 0) + Number(p.quantity||0) * Number(p.costPrice||0);
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [products]);

  const stockLevels = useMemo(() => products.slice().sort((a,b)=>Number(b.quantity||0)-Number(a.quantity||0)).slice(0,10).map((p) => ({ name: p.name.slice(0,12), quantity: Number(p.quantity||0), minimum: Number(p.minimumStock||0) })), [products]);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Inventory Analytics" description="Stock value distribution and product levels." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card><CardHeader><CardTitle>Inventory Value by Category</CardTitle></CardHeader><CardContent className="h-72"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={valueByCategory} dataKey="value" nameKey="name" outerRadius={90} label>{valueByCategory.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]} />)}</Pie><Tooltip formatter={(v)=>formatCurrency(v)} /></PieChart></ResponsiveContainer></CardContent></Card>
        <Card><CardHeader><CardTitle>Top Stock Levels</CardTitle></CardHeader><CardContent className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={stockLevels}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="name" tick={{fontSize:11}} /><YAxis tick={{fontSize:12}} /><Tooltip /><Bar dataKey="quantity" fill="#2563eb" radius={[4,4,0,0]} /><Bar dataKey="minimum" fill="#f59e0b" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer></CardContent></Card>
      </div>
    </div>
  );
}

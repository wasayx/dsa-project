import { useMemo } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Table from '../../components/common/Table.jsx';
import Badge from '../../components/common/Badge.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card.jsx';
import { useData } from '../../context/DataContext.jsx';
import { formatCurrency } from '../../utils/constants.js';
import { MinHeap } from '../../dsa/heaps/MinHeap.js';

export default function LowStock() {
  const { products } = useData();

  const lowStockItems = useMemo(() => products.filter((p) => Number(p.quantity || 0) <= Number(p.minimumStock || 0)), [products]);

  // Use MinHeap to prioritize low-stock products
  const heap = useMemo(() => {
    const h = new MinHeap((a, b) => a.priority - b.priority);
    h.buildHeap(lowStockItems.map((p) => {
      const qty = Number(p.quantity || 0);
      const min = Number(p.minimumStock || 0);
      return { priority: min > 0 ? qty / min : (qty <= 0 ? -1 : 0), product: p };
    }));
    return h;
  }, [lowStockItems]);

  const prioritized = useMemo(() => {
    // extract all to show priority order without mutating original heap
    const copy = new MinHeap((a, b) => a.priority - b.priority);
    copy.buildHeap(heap.toArray());
    const out = [];
    while (!copy.isEmpty()) out.push(copy.extractMin());
    return out.map((x) => x.product);
  }, [heap]);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Low Stock Alerts" description="Products prioritized by Min-Heap (most urgent first)." />
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent><div className="text-sm text-slate-500">Low Stock Items</div><div className="mt-1 text-2xl font-bold text-amber-600">{lowStockItems.filter(p=>Number(p.quantity||0)>0).length}</div></CardContent></Card>
        <Card><CardContent><div className="text-sm text-slate-500">Out of Stock</div><div className="mt-1 text-2xl font-bold text-red-600">{lowStockItems.filter(p=>Number(p.quantity||0)<=0).length}</div></CardContent></Card>
        <Card><CardContent><div className="text-sm text-slate-500">Restock Value (est.)</div><div className="mt-1 text-2xl font-bold text-slate-900">{formatCurrency(lowStockItems.reduce((s,p)=>s+Math.max(0,Number(p.minimumStock||0)-Number(p.quantity||0))*Number(p.costPrice||0),0))}</div></CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle>Priority Restock Queue (Min-Heap)</CardTitle></CardHeader>
        <Table
          columns={[
            { header: 'Priority', render: (_, i) => <span className="font-mono text-xs text-slate-500">#{i + 1}</span> },
            { header: 'Product', render: (r) => <div><div className="font-medium text-slate-900">{r.name}</div><div className="text-xs text-slate-500">{r.sku}</div></div> },
            { header: 'Current', render: (r) => <Badge tone={Number(r.quantity||0)<=0?'red':'amber'}>{r.quantity}</Badge> },
            { header: 'Minimum', key: 'minimumStock' },
            { header: 'Deficit', render: (r) => Math.max(0, Number(r.minimumStock||0)-Number(r.quantity||0)) },
            { header: 'Supplier', render: (r) => r.supplierName || '—' },
          ]}
          rows={prioritized}
          empty="No low stock alerts. Inventory levels are healthy."
        />
      </Card>
    </div>
  );
}

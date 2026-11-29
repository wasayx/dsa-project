import { useMemo, useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Table from '../../components/common/Table.jsx';
import Badge from '../../components/common/Badge.jsx';
import { useData } from '../../context/DataContext.jsx';
import { formatDate } from '../../utils/constants.js';

export default function StockMovements() {
  const { transactions, dsa } = useData();
  const [dir, setDir] = useState('forward');
  const [filter, setFilter] = useState('');

  // Use doubly linked list for navigation demonstration
  const listForward = dsa.transactionList.traverseForward();
  const listBackward = dsa.transactionList.traverseBackward();
  const base = dir === 'forward' ? listForward : listBackward;
  const rows = useMemo(() => {
    const q = filter.toLowerCase();
    const filtered = base.filter((t) => [t.productName, t.type, t.reason, t.sku].some((v) => String(v || '').toLowerCase().includes(q)));
    return [...filtered].reverse().slice(0, 200); // show recent first by default view
  }, [base, filter]);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Stock Movements" description="Transaction history navigated via Doubly Linked List (forward/backward)." actions={
        <div className="flex gap-2">
          <select value={dir} onChange={(e) => setDir(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option value="forward">Forward traversal</option><option value="backward">Backward traversal</option></select>
        </div>
      } />
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter by product, type, reason..." className="w-full max-w-sm rounded-lg border border-slate-200 px-3 py-2 text-sm" />
      </div>
      <Table
        columns={[
          { header: 'Date', render: (r) => formatDate(r.createdAt) },
          { header: 'Product', render: (r) => <div><div className="font-medium text-slate-900">{r.productName}</div><div className="text-xs text-slate-500">{r.sku}</div></div> },
          { header: 'Type', render: (r) => <Badge tone={String(r.type).includes('In') || r.type==='Order Restock' ? 'green' : String(r.type).includes('Out') || r.type==='Order Deduction' ? 'amber' : 'slate'}>{r.type}</Badge> },
          { header: 'Qty', key: 'quantity' },
          { header: 'Before', key: 'previousQuantity' },
          { header: 'After', key: 'newQuantity' },
          { header: 'Reason', render: (r) => r.reason || '—' },
          { header: 'User', render: (r) => r.userName || '—' },
        ]}
        rows={rows}
        empty="No stock movements recorded."
      />
    </div>
  );
}

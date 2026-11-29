import { useState } from 'react';
import { Printer, Eye } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Table from '../../components/common/Table.jsx';
import Modal from '../../components/common/Modal.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import { useData } from '../../context/DataContext.jsx';
import { formatCurrency, formatDate } from '../../utils/constants.js';

export default function Invoices() {
  const { orders } = useData();
  const [viewing, setViewing] = useState(null);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Invoices" description="View and print order invoices." />
      <Table
        columns={[
          { header: 'Invoice / Order', render: (r) => <span className="font-medium text-slate-900">{r.orderNumber || r.id.slice(0,8)}</span> },
          { header: 'Customer', render: (r) => r.customerName || '—' },
          { header: 'Date', render: (r) => formatDate(r.createdAt) },
          { header: 'Total', render: (r) => formatCurrency(r.total) },
          { header: 'Payment', render: (r) => <Badge tone={statusTone(r.paymentStatus)}>{r.paymentStatus || 'Unpaid'}</Badge> },
          { header: 'Actions', render: (r) => <div className="flex gap-1"><button onClick={() => setViewing(r)} className="rounded p-1.5 text-slate-400 hover:bg-slate-100"><Eye className="h-4 w-4" /></button></div> },
        ]}
        rows={orders}
        empty="No invoices available."
      />
      <Modal open={!!viewing} onClose={() => setViewing(null)} title={`Invoice ${viewing?.orderNumber || ''}`} maxWidth="max-w-3xl">
        {viewing && (
          <div className="space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div><div className="text-xl font-bold text-slate-900">StockSphere</div><div className="text-sm text-slate-500">Inventory & E-Commerce Management</div></div>
              <div className="text-right text-sm"><div className="font-semibold">{viewing.orderNumber}</div><div className="text-slate-500">{formatDate(viewing.createdAt)}</div></div>
            </div>
            <div className="text-sm"><span className="text-slate-500">Bill to:</span> <span className="font-medium">{viewing.customerName}</span></div>
            <Table columns={[
              { header: 'Item', render: (r) => r.name },
              { header: 'Qty', key: 'quantity' },
              { header: 'Price', render: (r) => formatCurrency(r.price) },
              { header: 'Amount', render: (r) => formatCurrency(Number(r.price)*Number(r.quantity)) },
            ]} rows={viewing.items || []} />
            <div className="ml-auto max-w-xs text-sm space-y-1">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(viewing.subtotal)}</span></div>
              <div className="flex justify-between"><span>Discount</span><span>-{formatCurrency(viewing.discount)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>{formatCurrency(viewing.tax)}</span></div>
              <div className="flex justify-between font-semibold text-slate-900 border-t border-slate-200 pt-1"><span>Total</span><span>{formatCurrency(viewing.total)}</span></div>
            </div>
            <div className="flex justify-end gap-2 no-print"><Button variant="secondary" onClick={() => window.print()}><Printer className="h-4 w-4" />Print</Button></div>
          </div>
        )}
      </Modal>
    </div>
  );
}

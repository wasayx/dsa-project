import { useMemo, useState } from 'react';
import { Plus, Eye, ArrowRight, XCircle, RotateCcw } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import Table from '../../components/common/Table.jsx';
import Modal from '../../components/common/Modal.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import { Input, Select } from '../../components/common/Input.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatCurrency, formatDate, generateId } from '../../utils/constants.js';
import { db } from '../../firebase/config.js';
import { doc, collection, runTransaction, serverTimestamp } from 'firebase/firestore';

const STATUS_FLOW = ['Pending', 'Processing', 'Shipped', 'Delivered'];

export default function Orders() {
  const { orders, customers, products, createRecord, updateRecord, patchData, dsa, notify } = useData();
  const { user, profile } = useAuth();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  const [form, setForm] = useState({
    customerId: '', discount: 0, taxRate: 8, priority: 'Normal', notes: '',
    items: [{ productId: '', quantity: 1 }],
  });

  const filtered = useMemo(() => {
    const q = filter.toLowerCase();
    return orders.filter((o) => [o.orderNumber, o.customerName, o.status].some((v) => String(v || '').toLowerCase().includes(q)));
  }, [orders, filter]);

  const addItem = () => setForm((f) => ({ ...f, items: [...f.items, { productId: '', quantity: 1 }] }));
  const updateItem = (idx, patch) => setForm((f) => ({ ...f, items: f.items.map((it, i) => i === idx ? { ...it, ...patch } : it) }));
  const removeItem = (idx) => setForm((f) => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));

  const lineItems = form.items.map((it) => {
    const p = products.find((x) => x.id === it.productId);
    const qty = Number(it.quantity || 0);
    const price = Number(p?.sellingPrice || 0);
    return { ...it, name: p?.name || '', price, subtotal: qty * price, available: Number(p?.quantity || 0), sku: p?.sku || '' };
  });
  const subtotal = lineItems.reduce((s, i) => s + i.subtotal, 0);
  const discount = Number(form.discount || 0);
  const tax = (subtotal - discount) * (Number(form.taxRate || 0) / 100);
  const total = Math.max(0, subtotal - discount + tax);

  const createOrder = async (e) => {
    e.preventDefault();
    if (!form.customerId) return toast.error('Select a customer');
    if (lineItems.some((i) => !i.productId || i.quantity <= 0)) return toast.error('Each item must have a product and quantity');
    for (const item of lineItems) {
      if (item.quantity > item.available) return toast.error(`Insufficient stock for ${item.name}`);
    }
    setSaving(true);
    try {
      const customer = customers.find((c) => c.id === form.customerId);
      const orderNumber = `ORD-${Date.now().toString().slice(-8)}`;
      const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;

      await runTransaction(db, async (tx) => {
        // read all products first
        const reads = [];
        for (const item of lineItems) {
          const pRef = doc(db, 'products', item.productId);
          reads.push({ item, pRef, snap: await tx.get(pRef) });
        }
        for (const { item, snap } of reads) {
          if (!snap.exists()) throw new Error(`Product ${item.name} not found`);
          const qty = Number(snap.data().quantity || 0);
          if (qty < item.quantity) throw new Error(`Insufficient stock for ${snap.data().name}`);
        }
        // apply updates
        for (const { item, pRef, snap } of reads) {
          const prevQty = Number(snap.data().quantity || 0);
          const newQty = prevQty - Number(item.quantity);
          tx.update(pRef, { quantity: newQty, updatedAt: serverTimestamp() });
          const tRef = doc(collection(db, 'transactions'));
          tx.set(tRef, {
            productId: item.productId, productName: snap.data().name, sku: snap.data().sku || '',
            type: 'Order Deduction', quantity: Number(item.quantity), previousQuantity: prevQty, newQuantity: newQty,
            reason: `Order ${orderNumber}`, relatedOrderId: orderId, userId: user.uid, userName: profile?.name || user.email,
            createdAt: serverTimestamp(),
          });
        }
        const oRef = doc(db, 'orders', orderId);
        tx.set(oRef, {
          orderNumber, customerId: form.customerId, customerName: customer?.name || '',
          items: lineItems.map((i) => ({ productId: i.productId, name: i.name, sku: i.sku, quantity: Number(i.quantity), price: i.price })),
          subtotal, discount, taxRate: Number(form.taxRate || 0), tax, total,
          status: 'Pending', paymentStatus: 'Unpaid', priority: form.priority, notes: form.notes || '',
          createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
        });
      });

      // Update local state
      patchData('products', (prev) => prev.map((p) => {
        const item = lineItems.find((i) => i.productId === p.id);
        return item ? { ...p, quantity: Number(p.quantity || 0) - Number(item.quantity) } : p;
      }));
      const newOrder = { id: orderId, orderNumber, customerId: form.customerId, customerName: customer?.name || '', items: lineItems.map((i)=>({productId:i.productId,name:i.name,sku:i.sku,quantity:Number(i.quantity),price:i.price})), subtotal, discount, tax, total, status: 'Pending', paymentStatus: 'Unpaid', priority: form.priority, createdAt: new Date() };
      patchData('orders', (prev) => [newOrder, ...prev]);
      dsa.orderQueue.enqueue(newOrder);
      await notify('Order Created', `Order ${orderNumber} created and queued for processing.`, 'success');
      toast.success(`Order ${orderNumber} created`);
      setOpen(false);
      setForm({ customerId: '', discount: 0, taxRate: 8, priority: 'Normal', notes: '', items: [{ productId: '', quantity: 1 }] });
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const advanceStatus = async (order) => {
    const idx = STATUS_FLOW.indexOf(order.status);
    if (idx < 0 || idx >= STATUS_FLOW.length - 1) return;
    const next = STATUS_FLOW[idx + 1];
    try {
      // If moving from Pending to Processing, dequeue from queue (demonstration)
      if (order.status === 'Pending') {
        const front = dsa.orderQueue.front();
        if (front && front.id === order.id) dsa.orderQueue.dequeue();
      }
      await updateRecord('orders', order.id, { status: next });
      toast.success(`Order moved to ${next}`);
    } catch (err) { toast.error(err.message); }
  };

  const cancelOrReturn = async (order, status) => {
    if (!['Pending','Processing'].includes(order.status) && status === 'Cancelled') return toast.error('Only pending/processing orders can be cancelled');
    if (order.status !== 'Delivered' && status === 'Returned') return toast.error('Only delivered orders can be returned');
    setSaving(true);
    try {
      await runTransaction(db, async (tx) => {
        // restock items
        for (const item of (order.items || [])) {
          const pRef = doc(db, 'products', item.productId);
          const pSnap = await tx.get(pRef);
          if (!pSnap.exists()) continue;
          const prevQty = Number(pSnap.data().quantity || 0);
          const newQty = prevQty + Number(item.quantity || 0);
          tx.update(pRef, { quantity: newQty, updatedAt: serverTimestamp() });
          const tRef = doc(collection(db, 'transactions'));
          tx.set(tRef, {
            productId: item.productId, productName: item.name, sku: item.sku || '', type: 'Order Restock',
            quantity: Number(item.quantity), previousQuantity: prevQty, newQuantity: newQty,
            reason: `${status} - ${order.orderNumber}`, relatedOrderId: order.id, userId: user.uid, userName: profile?.name || user.email,
            createdAt: serverTimestamp(),
          });
        }
        tx.update(doc(db, 'orders', order.id), { status, updatedAt: serverTimestamp() });
      });
      patchData('orders', (prev) => prev.map((o) => o.id === order.id ? { ...o, status } : o));
      patchData('products', (prev) => prev.map((p) => {
        const item = (order.items || []).find((i) => i.productId === p.id);
        return item ? { ...p, quantity: Number(p.quantity || 0) + Number(item.quantity || 0) } : p;
      }));
      toast.success(`Order ${status.toLowerCase()}`);
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Orders" description="Manage order lifecycle. Pending orders are processed via FIFO Queue." actions={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" />Create Order</Button>} />
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Search orders..." className="w-full max-w-sm rounded-lg border border-slate-200 px-3 py-2 text-sm" />
      </div>
      <Table
        columns={[
          { header: 'Order', render: (r) => <div><div className="font-medium text-slate-900">{r.orderNumber || r.id.slice(0,8)}</div><div className="text-xs text-slate-500">{formatDate(r.createdAt)}</div></div> },
          { header: 'Customer', render: (r) => r.customerName || '—' },
          { header: 'Items', render: (r) => (r.items || []).length },
          { header: 'Total', render: (r) => formatCurrency(r.total) },
          { header: 'Status', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
          { header: 'Payment', render: (r) => <Badge tone={statusTone(r.paymentStatus)}>{r.paymentStatus || 'Unpaid'}</Badge> },
          { header: 'Actions', render: (r) => (
            <div className="flex gap-1">
              <button onClick={() => setViewing(r)} className="rounded p-1.5 text-slate-400 hover:bg-slate-100"><Eye className="h-4 w-4" /></button>
              {STATUS_FLOW.includes(r.status) && STATUS_FLOW.indexOf(r.status) < STATUS_FLOW.length - 1 && (
                <button onClick={() => advanceStatus(r)} title="Advance status" className="rounded p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600"><ArrowRight className="h-4 w-4" /></button>
              )}
              {['Pending','Processing'].includes(r.status) && <button onClick={() => cancelOrReturn(r, 'Cancelled')} title="Cancel" className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"><XCircle className="h-4 w-4" /></button>}
              {r.status === 'Delivered' && <button onClick={() => cancelOrReturn(r, 'Returned')} title="Return" className="rounded p-1.5 text-slate-400 hover:bg-amber-50 hover:text-amber-600"><RotateCcw className="h-4 w-4" /></button>}
            </div>
          ) },
        ]}
        rows={filtered}
        empty="No orders found."
      />

      <Modal open={open} onClose={() => setOpen(false)} title="Create Order" maxWidth="max-w-4xl">
        <form onSubmit={createOrder} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Select label="Customer" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} required>
              <option value="">Select customer</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
            <Input label="Discount (PKR)" type="number" min="0" step="1" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} />
            <Input label="Tax Rate (%)" type="number" min="0" step="0.01" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: e.target.value })} />
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between"><span className="text-sm font-medium text-slate-700">Items</span><Button type="button" variant="secondary" size="sm" onClick={addItem}>Add Item</Button></div>
            <div className="space-y-2">
              {lineItems.map((item, idx) => (
                <div key={idx} className="grid gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-12">
                  <div className="sm:col-span-6">
                    <select value={item.productId} onChange={(e) => updateItem(idx, { productId: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" required>
                      <option value="">Select product</option>
                      {products.filter((p) => p.status !== 'inactive').map((p) => <option key={p.id} value={p.id}>{p.name} — {formatCurrency(p.sellingPrice)} ({p.quantity} avail)</option>)}
                    </select>
                  </div>
                  <div className="sm:col-span-2"><input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(idx, { quantity: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" /></div>
                  <div className="sm:col-span-3 flex items-center text-sm text-slate-600">{formatCurrency(item.subtotal)}{item.productId && item.quantity > item.available && <span className="ml-2 text-xs text-red-600">Insufficient</span>}</div>
                  <div className="sm:col-span-1 flex justify-end">{form.items.length > 1 && <button type="button" onClick={() => removeItem(idx)} className="text-slate-400 hover:text-red-600"><XCircle className="h-4 w-4" /></button>}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
            <div className="flex justify-between"><span>Discount</span><span>-{formatCurrency(discount)}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>{formatCurrency(tax)}</span></div>
            <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 font-semibold text-slate-900"><span>Total</span><span>{formatCurrency(total)}</span></div>
          </div>
          <div className="flex justify-end gap-2"><Button variant="secondary" type="button" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" loading={saving}>Create Order</Button></div>
        </form>
      </Modal>

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={`Order ${viewing?.orderNumber || ''}`} maxWidth="max-w-3xl">
        {viewing && (
          <div className="space-y-4" id="invoice-print">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-slate-500">Customer:</span> <span className="font-medium">{viewing.customerName}</span></div>
              <div><span className="text-slate-500">Date:</span> <span className="font-medium">{formatDate(viewing.createdAt)}</span></div>
              <div><span className="text-slate-500">Status:</span> <Badge tone={statusTone(viewing.status)}>{viewing.status}</Badge></div>
              <div><span className="text-slate-500">Payment:</span> <Badge tone={statusTone(viewing.paymentStatus)}>{viewing.paymentStatus || 'Unpaid'}</Badge></div>
            </div>
            <Table columns={[
              { header: 'Product', render: (r) => r.name },
              { header: 'Qty', key: 'quantity' },
              { header: 'Price', render: (r) => formatCurrency(r.price) },
              { header: 'Subtotal', render: (r) => formatCurrency(Number(r.price) * Number(r.quantity)) },
            ]} rows={viewing.items || []} />
            <div className="ml-auto max-w-xs text-sm space-y-1">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(viewing.subtotal)}</span></div>
              <div className="flex justify-between"><span>Discount</span><span>-{formatCurrency(viewing.discount)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>{formatCurrency(viewing.tax)}</span></div>
              <div className="flex justify-between font-semibold text-slate-900 border-t border-slate-200 pt-1"><span>Total</span><span>{formatCurrency(viewing.total)}</span></div>
            </div>
            <div className="flex justify-end gap-2 no-print">
              <Button variant="secondary" onClick={() => window.print()}>Print Invoice</Button>
              <Button variant="secondary" onClick={() => setViewing(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

import { useState } from 'react';
import { Plus, ArrowDownUp, Undo2, Package } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import Table from '../../components/common/Table.jsx';
import Modal from '../../components/common/Modal.jsx';
import { Input, Select } from '../../components/common/Input.jsx';
import Badge from '../../components/common/Badge.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatCurrency } from '../../utils/constants.js';

export default function Inventory() {
  const { products, warehouses, adjustInventory, undoLastInventoryChange, updateRecord, dsa } = useData();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ productId: '', type: 'Stock In', quantity: '', reason: '', toWarehouseId: '' });

  const totalValue = products.reduce((s, p) => s + Number(p.quantity || 0) * Number(p.costPrice || 0), 0);
  const lowStock = products.filter((p) => Number(p.quantity || 0) > 0 && Number(p.quantity || 0) <= Number(p.minimumStock || 0)).length;
  const outStock = products.filter((p) => Number(p.quantity || 0) <= 0).length;

  const submit = async (e) => {
    e.preventDefault();
    const qty = Number(form.quantity);
    if (!form.productId) return toast.error('Select a product');
    if (!Number.isFinite(qty) || qty <= 0) return toast.error('Quantity must be a positive number');
    setSaving(true);
    try {
      if (form.type === 'Transfer') {
        if (!form.toWarehouseId) throw new Error('Select destination warehouse');
        const product = products.find((p) => p.id === form.productId);
        if (!product) throw new Error('Product not found');
        if (Number(product.quantity) < qty) throw new Error('Insufficient stock for transfer');
        await adjustInventory({ productId: form.productId, type: 'Transfer Out', quantity: qty, reason: form.reason || `Transfer to ${warehouses.find(w=>w.id===form.toWarehouseId)?.name || 'warehouse'}` });
        await adjustInventory({ productId: form.productId, type: 'Transfer In', quantity: qty, reason: form.reason || `Transfer from ${warehouses.find(w=>w.id===product.warehouseId)?.name || 'warehouse'}` });
        await updateRecord('products', form.productId, { warehouseId: form.toWarehouseId, warehouseName: warehouses.find(w=>w.id===form.toWarehouseId)?.name || '' });
        toast.success('Stock transferred');
      } else {
        await adjustInventory({ productId: form.productId, type: form.type, quantity: qty, reason: form.reason });
        toast.success('Inventory updated');
      }
      setOpen(false);
      setForm({ productId: '', type: 'Stock In', quantity: '', reason: '', toWarehouseId: '' });
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleUndo = async () => {
    setSaving(true);
    try { await undoLastInventoryChange(); toast.success('Last inventory change undone (Stack pop)'); }
    catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Inventory"
        description={`Manage stock levels, adjustments, and transfers. Undo stack size: ${dsa.undoStack.size()}.`}
        actions={<div className="flex gap-2"><Button variant="secondary" onClick={handleUndo} loading={saving}><Undo2 className="h-4 w-4" />Undo Last</Button><Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" />Adjust Stock</Button></div>}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Inventory Value" value={formatCurrency(totalValue)} icon={Package} tone="green" />
        <StatCard title="Total Units" value={products.reduce((s,p)=>s+Number(p.quantity||0),0).toLocaleString()} icon={ArrowDownUp} tone="blue" />
        <StatCard title="Low Stock" value={lowStock} icon={Package} tone="amber" />
        <StatCard title="Out of Stock" value={outStock} icon={Package} tone="red" />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4"><h3 className="font-semibold text-slate-900">Current Stock</h3></div>
        <Table
          columns={[
            { header: 'Product', render: (r) => <div><div className="font-medium text-slate-900">{r.name}</div><div className="text-xs text-slate-500">{r.sku}</div></div> },
            { header: 'Warehouse', render: (r) => r.warehouseName || '—' },
            { header: 'Qty', render: (r) => <span className="font-medium">{r.quantity}</span> },
            { header: 'Min', key: 'minimumStock' },
            { header: 'Status', render: (r) => { const q=Number(r.quantity||0), m=Number(r.minimumStock||0); return <Badge tone={q<=0?'red':q<=m?'amber':'green'}>{q<=0?'Out of Stock':q<=m?'Low Stock':'In Stock'}</Badge>; } },
            { header: 'Value', render: (r) => formatCurrency(Number(r.quantity||0) * Number(r.costPrice||0)) },
          ]}
          rows={products}
          empty="No products in inventory."
        />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Inventory Adjustment" maxWidth="max-w-xl">
        <form onSubmit={submit} className="space-y-4">
          <Select label="Product" value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })} required>
            <option value="">Select product</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.quantity} {p.unit || 'pcs'})</option>)}
          </Select>
          <Select label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option value="Stock In">Stock In</option>
            <option value="Stock Out">Stock Out</option>
            <option value="Adjustment">Adjustment (set absolute quantity)</option>
            <option value="Transfer">Transfer between warehouses</option>
          </Select>
          {form.type === 'Transfer' && (
            <Select label="Destination Warehouse" value={form.toWarehouseId} onChange={(e) => setForm({ ...form, toWarehouseId: e.target.value })} required>
              <option value="">Select warehouse</option>
              {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </Select>
          )}
          <Input label={form.type === 'Adjustment' ? 'New Quantity' : 'Quantity'} type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} required />
          <Input label="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Reason for adjustment" />
          <div className="flex justify-end gap-2"><Button variant="secondary" type="button" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" loading={saving}>Apply</Button></div>
        </form>
      </Modal>
    </div>
  );
}

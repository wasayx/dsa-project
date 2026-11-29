import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Eye } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import Table from '../../components/common/Table.jsx';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { Input, Textarea } from '../../components/common/Input.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatCurrency } from '../../utils/constants.js';

const empty = { name: '', email: '', phone: '', address: '' };

export default function Customers() {
  const { customers, orders, createRecord, updateRecord, deleteRecord } = useData();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [confirm, setConfirm] = useState(null);
  const [saving, setSaving] = useState(false);

  const stats = useMemo(() => {
    const map = {};
    orders.forEach((o) => {
      if (!o.customerId) return;
      if (!map[o.customerId]) map[o.customerId] = { count: 0, spent: 0 };
      map[o.customerId].count += 1;
      if (!['Cancelled'].includes(o.status)) map[o.customerId].spent += Number(o.total || 0);
    });
    return map;
  }, [orders]);

  const filtered = customers.filter((c) => [c.name, c.email, c.phone].some((v) => String(v || '').toLowerCase().includes(search.toLowerCase())));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) { await updateRecord('customers', editing.id, form); toast.success('Customer updated'); }
      else { await createRecord('customers', form); toast.success('Customer created'); }
      setOpen(false);
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const onDelete = async () => {
    setSaving(true);
    try { await deleteRecord('customers', confirm.id); toast.success('Customer deleted'); setConfirm(null); }
    catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Customers" description="Manage customer profiles and purchase history." actions={<Button onClick={() => { setEditing(null); setForm(empty); setOpen(true); }}><Plus className="h-4 w-4" />Add Customer</Button>} />
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customers..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm" /></div>
      </div>
      <Table
        columns={[
          { header: 'Name', render: (r) => <div><div className="font-medium text-slate-900">{r.name}</div><div className="text-xs text-slate-500">{r.email}</div></div> },
          { header: 'Phone', key: 'phone' },
          { header: 'Orders', render: (r) => stats[r.id]?.count || 0 },
          { header: 'Total Spent', render: (r) => formatCurrency(stats[r.id]?.spent || 0) },
          { header: 'Actions', render: (r) => (
            <div className="flex gap-1">
              <button onClick={() => setViewing(r)} className="rounded p-1.5 text-slate-400 hover:bg-slate-100"><Eye className="h-4 w-4" /></button>
              <button onClick={() => { setEditing(r); setForm({ name: r.name||'', email: r.email||'', phone: r.phone||'', address: r.address||'' }); setOpen(true); }} className="rounded p-1.5 text-slate-400 hover:bg-slate-100"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => setConfirm(r)} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          ) },
        ]}
        rows={filtered}
        empty="No customers found."
      />
      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Customer' : 'Add Customer'}>
        <form onSubmit={save} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Textarea label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={3} />
          <div className="flex justify-end gap-2"><Button variant="secondary" type="button" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" loading={saving}>Save</Button></div>
        </form>
      </Modal>
      <Modal open={!!viewing} onClose={() => setViewing(null)} title="Customer Profile" maxWidth="max-w-2xl">
        {viewing && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-slate-500">Name:</span> <span className="font-medium">{viewing.name}</span></div>
              <div><span className="text-slate-500">Email:</span> <span className="font-medium">{viewing.email || '—'}</span></div>
              <div><span className="text-slate-500">Phone:</span> <span className="font-medium">{viewing.phone || '—'}</span></div>
              <div><span className="text-slate-500">Total spent:</span> <span className="font-medium">{formatCurrency(stats[viewing.id]?.spent || 0)}</span></div>
            </div>
            <div><div className="text-sm font-semibold text-slate-800 mb-2">Purchase history</div>
              <Table columns={[
                { header: 'Order', render: (r) => r.orderNumber || r.id.slice(0,8) },
                { header: 'Total', render: (r) => formatCurrency(r.total) },
                { header: 'Status', render: (r) => r.status },
              ]} rows={orders.filter((o) => o.customerId === viewing.id).slice(0,10)} empty="No orders." />
            </div>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={onDelete} loading={saving} title="Delete customer" message={`Delete "${confirm?.name}"?`} />
    </div>
  );
}

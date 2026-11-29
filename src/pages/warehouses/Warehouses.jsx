import { useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import Table from '../../components/common/Table.jsx';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { Input, Select } from '../../components/common/Input.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const empty = { name: '', location: '', capacity: '', status: 'active' };

export default function Warehouses() {
  const { warehouses, products, createRecord, updateRecord, deleteRecord } = useData();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [confirm, setConfirm] = useState(null);
  const [saving, setSaving] = useState(false);

  const filtered = warehouses.filter((w) => [w.name, w.location].some((v) => String(v || '').toLowerCase().includes(search.toLowerCase())));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, capacity: Number(form.capacity || 0) };
      if (editing) { await updateRecord('warehouses', editing.id, payload); toast.success('Warehouse updated'); }
      else { await createRecord('warehouses', { ...payload, connections: [] }); toast.success('Warehouse created'); }
      setOpen(false);
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Warehouses" description="Manage warehouse locations, capacity, and inventory allocation." actions={<Button onClick={() => { setEditing(null); setForm(empty); setOpen(true); }}><Plus className="h-4 w-4" />Add Warehouse</Button>} />
      <div className="rounded-xl border border-slate-200 bg-white p-4"><div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search warehouses..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm" /></div></div>
      <Table
        columns={[
          { header: 'Warehouse', render: (r) => <div><div className="font-medium text-slate-900">{r.name}</div><div className="text-xs text-slate-500">{r.location}</div></div> },
          { header: 'Capacity', render: (r) => Number(r.capacity || 0).toLocaleString() },
          { header: 'Stock', render: (r) => products.filter((p) => p.warehouseId === r.id).reduce((s, p) => s + Number(p.quantity || 0), 0).toLocaleString() },
          { header: 'Status', render: (r) => <Badge tone={statusTone(r.status === 'active' ? 'Active' : 'Inactive')}>{r.status}</Badge> },
          { header: 'Actions', render: (r) => (
            <div className="flex gap-1">
              <button onClick={() => { setEditing(r); setForm({ name: r.name||'', location: r.location||'', capacity: r.capacity??'', status: r.status||'active' }); setOpen(true); }} className="rounded p-1.5 text-slate-400 hover:bg-slate-100"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => setConfirm(r)} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          ) },
        ]}
        rows={filtered}
        empty="No warehouses found."
      />
      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Warehouse' : 'Add Warehouse'}>
        <form onSubmit={save} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
          <Input label="Capacity" type="number" min="0" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></Select>
          <div className="flex justify-end gap-2"><Button variant="secondary" type="button" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" loading={saving}>Save</Button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={async () => { setSaving(true); try { await deleteRecord('warehouses', confirm.id); toast.success('Warehouse deleted'); setConfirm(null); } catch(e){toast.error(e.message);} finally{setSaving(false);} }} loading={saving} title="Delete warehouse" message={`Delete "${confirm?.name}"?`} />
    </div>
  );
}

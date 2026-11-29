import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import Table from '../../components/common/Table.jsx';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { Input, Textarea } from '../../components/common/Input.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const empty = { name: '', email: '', phone: '', address: '', contactPerson: '' };

export default function Suppliers() {
  const { suppliers, products, createRecord, updateRecord, deleteRecord } = useData();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [confirm, setConfirm] = useState(null);
  const [saving, setSaving] = useState(false);

  const filtered = suppliers.filter((s) => [s.name, s.email, s.contactPerson].some((v) => String(v || '').toLowerCase().includes(search.toLowerCase())));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) { await updateRecord('suppliers', editing.id, form); toast.success('Supplier updated'); }
      else { await createRecord('suppliers', form); toast.success('Supplier created'); }
      setOpen(false);
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Suppliers" description="Manage supplier relationships and associated products." actions={<Button onClick={() => { setEditing(null); setForm(empty); setOpen(true); }}><Plus className="h-4 w-4" />Add Supplier</Button>} />
      <div className="rounded-xl border border-slate-200 bg-white p-4"><div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search suppliers..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm" /></div></div>
      <Table
        columns={[
          { header: 'Supplier', render: (r) => <div><div className="font-medium text-slate-900">{r.name}</div><div className="text-xs text-slate-500">{r.email}</div></div> },
          { header: 'Contact', key: 'contactPerson' },
          { header: 'Phone', key: 'phone' },
          { header: 'Products', render: (r) => products.filter((p) => p.supplierId === r.id).length },
          { header: 'Actions', render: (r) => (
            <div className="flex gap-1">
              <button onClick={() => { setEditing(r); setForm({ name: r.name||'', email: r.email||'', phone: r.phone||'', address: r.address||'', contactPerson: r.contactPerson||'' }); setOpen(true); }} className="rounded p-1.5 text-slate-400 hover:bg-slate-100"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => setConfirm(r)} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          ) },
        ]}
        rows={filtered}
        empty="No suppliers found."
      />
      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Supplier' : 'Add Supplier'}>
        <form onSubmit={save} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Contact Person" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Textarea label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={3} />
          <div className="flex justify-end gap-2"><Button variant="secondary" type="button" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" loading={saving}>Save</Button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={async () => { setSaving(true); try { await deleteRecord('suppliers', confirm.id); toast.success('Supplier deleted'); setConfirm(null); } catch(e){toast.error(e.message);} finally{setSaving(false);} }} loading={saving} title="Delete supplier" message={`Delete "${confirm?.name}"?`} />
    </div>
  );
}

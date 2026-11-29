import { useState } from 'react';
import { Plus, Pencil, Trash2, FolderTree } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import Table from '../../components/common/Table.jsx';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { Input, Textarea } from '../../components/common/Input.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function Categories() {
  const { categories, products, createRecord, updateRecord, deleteRecord } = useData();
  const { role } = useAuth();
  const toast = useToast();
  const canEdit = ['ADMIN', 'MANAGER'].includes(role);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [confirm, setConfirm] = useState(null);
  const [saving, setSaving] = useState(false);

  const openAdd = () => { setEditing(null); setForm({ name: '', description: '' }); setOpen(true); };
  const openEdit = (c) => { setEditing(c); setForm({ name: c.name || '', description: c.description || '' }); setOpen(true); };

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        await updateRecord('categories', editing.id, { name: form.name.trim(), description: form.description.trim() });
        toast.success('Category updated');
      } else {
        await createRecord('categories', { name: form.name.trim(), description: form.description.trim() });
        toast.success('Category created');
      }
      setOpen(false);
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const onDelete = async () => {
    if (!confirm) return;
    setSaving(true);
    try {
      await deleteRecord('categories', confirm.id);
      toast.success('Category deleted');
      setConfirm(null);
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Categories" description="Organize your product catalog." actions={canEdit && <Button onClick={openAdd}><Plus className="h-4 w-4" />Add Category</Button>} />
      <Table
        columns={[
          { header: 'Name', render: (r) => <span className="font-medium text-slate-900">{r.name}</span> },
          { header: 'Description', render: (r) => r.description || '—' },
          { header: 'Products', render: (r) => products.filter((p) => p.categoryId === r.id).length },
          { header: 'Actions', render: (r) => canEdit && (
            <div className="flex gap-1">
              <button onClick={() => openEdit(r)} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => setConfirm(r)} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        rows={categories}
        empty="No categories yet."
      />
      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={save} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
          <div className="flex justify-end gap-2"><Button variant="secondary" type="button" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" loading={saving}>{editing ? 'Save' : 'Create'}</Button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={onDelete} loading={saving} title="Delete category" message={`Delete "${confirm?.name}"? Products will keep their data but lose this category reference.`} />
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Eye, Package, ArrowUpDown } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import Table from '../../components/common/Table.jsx';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import { Input, Select, Textarea } from '../../components/common/Input.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatCurrency, generateSKU } from '../../utils/constants.js';

const emptyForm = { name: '', sku: '', barcode: '', description: '', categoryId: '', supplierId: '', warehouseId: '', costPrice: '', sellingPrice: '', quantity: '0', minimumStock: '5', unit: 'pcs', imageUrl: '', status: 'active' };

export default function Products() {
  const { products, categories, suppliers, warehouses, createRecord, updateRecord, deleteRecord, dsa, notify } = useData();
  const { role } = useAuth();
  const toast = useToast();
  const canEdit = ['ADMIN', 'MANAGER'].includes(role);

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [selected, setSelected] = useState([]);
  const [open, setOpen] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [confirm, setConfirm] = useState(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    let list = [...products];
    const q = search.toLowerCase().trim();
    if (q) list = list.filter((p) => [p.name, p.sku, p.barcode, p.description, p.categoryName].some((v) => String(v || '').toLowerCase().includes(q)));
    if (catFilter) list = list.filter((p) => p.categoryId === catFilter);
    if (statusFilter) list = list.filter((p) => (p.status || 'active') === statusFilter);
    list.sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      const av = a[sortKey]; const bv = b[sortKey];
      if (typeof av === 'number' || ['quantity','costPrice','sellingPrice','minimumStock'].includes(sortKey)) return (Number(av||0) - Number(bv||0)) * dir;
      return String(av || '').localeCompare(String(bv || '')) * dir;
    });
    return list;
  }, [products, search, catFilter, statusFilter, sortKey, sortDir]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openAdd = () => { setEditing(null); setForm({ ...emptyForm, sku: generateSKU() }); setOpen(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name || '', sku: p.sku || '', barcode: p.barcode || '', description: p.description || '',
      categoryId: p.categoryId || '', supplierId: p.supplierId || '', warehouseId: p.warehouseId || '',
      costPrice: p.costPrice ?? '', sellingPrice: p.sellingPrice ?? '', quantity: p.quantity ?? 0,
      minimumStock: p.minimumStock ?? 0, unit: p.unit || 'pcs', imageUrl: p.imageUrl || '', status: p.status || 'active',
    });
    setOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Product name is required');
    if (!form.sku.trim()) return toast.error('SKU is required');
    const dup = products.find((p) => p.sku?.toLowerCase() === form.sku.trim().toLowerCase() && p.id !== editing?.id);
    if (dup) return toast.error('SKU must be unique');
    setSaving(true);
    try {
      const cat = categories.find((c) => c.id === form.categoryId);
      const sup = suppliers.find((s) => s.id === form.supplierId);
      const wh = warehouses.find((w) => w.id === form.warehouseId);
      const payload = {
        name: form.name.trim(),
        sku: form.sku.trim(),
        barcode: form.barcode.trim(),
        description: form.description.trim(),
        categoryId: form.categoryId || '',
        categoryName: cat?.name || '',
        supplierId: form.supplierId || '',
        supplierName: sup?.name || '',
        warehouseId: form.warehouseId || '',
        warehouseName: wh?.name || '',
        costPrice: Number(form.costPrice || 0),
        sellingPrice: Number(form.sellingPrice || 0),
        quantity: Math.max(0, Number(form.quantity || 0)),
        minimumStock: Math.max(0, Number(form.minimumStock || 0)),
        unit: form.unit || 'pcs',
        imageUrl: form.imageUrl.trim(),
        status: form.status || 'active',
      };
      if (editing) {
        await updateRecord('products', editing.id, payload);
        // explicit DSA sync
        dsa.productList.update((p) => p.id === editing.id, { ...editing, ...payload });
        dsa.bst.insert(String(payload.name).toLowerCase(), { ...editing, ...payload });
        dsa.avl.insert(String(payload.sku), { ...editing, ...payload });
        toast.success('Product updated');
      } else {
        const rec = await createRecord('products', payload);
        dsa.productList.append(rec);
        dsa.bst.insert(String(rec.name || '').toLowerCase(), rec);
        dsa.avl.insert(String(rec.sku || rec.id), rec);
        await notify('Product Added', `${rec.name} was added to the catalog.`, 'success');
        toast.success('Product created');
      }
      setOpen(false);
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const onDelete = async () => {
    if (!confirm) return;
    setSaving(true);
    try {
      await deleteRecord('products', confirm.id);
      dsa.productList.delete((p) => p.id === confirm.id);
      dsa.bst.delete(String(confirm.name || '').toLowerCase());
      dsa.avl.delete(String(confirm.sku || confirm.id));
      toast.success('Product deleted');
      setConfirm(null);
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const toggleSelect = (id) => setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);
  const toggleAll = () => setSelected(selected.length === paged.length ? [] : paged.map((p) => p.id));

  const bulkDelete = async () => {
    if (!selected.length) return;
    if (!window.confirm(`Delete ${selected.length} selected products?`)) return;
    for (const id of selected) {
      const p = products.find((x) => x.id === id);
      if (!p) continue;
      await deleteRecord('products', id);
      dsa.productList.delete((x) => x.id === id);
      dsa.bst.delete(String(p.name || '').toLowerCase());
      dsa.avl.delete(String(p.sku || p.id));
    }
    setSelected([]);
    toast.success('Selected products deleted');
  };

  const bulkStatus = async (status) => {
    for (const id of selected) await updateRecord('products', id, { status });
    setSelected([]);
    toast.success(`Products marked ${status}`);
  };

  const sortBy = (key) => { if (sortKey === key) setSortDir((d) => d === 'asc' ? 'desc' : 'asc'); else { setSortKey(key); setSortDir('asc'); } };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Products"
        description="Manage your catalog. Products are indexed in Linked List, BST, and AVL Tree."
        actions={canEdit && <Button onClick={openAdd}><Plus className="h-4 w-4" />Add Product</Button>}
      />

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name, SKU, barcode..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
        </div>
        <select value={catFilter} onChange={(e) => { setCatFilter(e.target.value); setPage(1); }} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option value="">All categories</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
        {canEdit && selected.length > 0 && (
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => bulkStatus('active')}>Activate</Button>
            <Button variant="secondary" size="sm" onClick={() => bulkStatus('inactive')}>Deactivate</Button>
            <Button variant="danger" size="sm" onClick={bulkDelete}>Delete ({selected.length})</Button>
          </div>
        )}
      </div>

      <Table
        columns={[
          { header: canEdit ? <input type="checkbox" checked={paged.length > 0 && selected.length === paged.length} onChange={toggleAll} /> : '#', render: (r, i) => canEdit ? <input type="checkbox" checked={selected.includes(r.id)} onChange={() => toggleSelect(r.id)} /> : (page - 1) * pageSize + i + 1 },
          { header: <button onClick={() => sortBy('name')} className="inline-flex items-center gap-1">Product <ArrowUpDown className="h-3 w-3" /></button>, render: (r) => (
            <div className="flex items-center gap-3">
              {r.imageUrl ? <img src={r.imageUrl} alt="" className="h-10 w-10 rounded-lg object-cover bg-slate-100" /> : <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-400"><Package className="h-4 w-4" /></div>}
              <div><div className="font-medium text-slate-900">{r.name}</div><div className="text-xs text-slate-500">{r.sku}</div></div>
            </div>
          ) },
          { header: 'Category', render: (r) => r.categoryName || '—' },
          { header: <button onClick={() => sortBy('quantity')} className="inline-flex items-center gap-1">Stock <ArrowUpDown className="h-3 w-3" /></button>, render: (r) => {
            const q = Number(r.quantity || 0), m = Number(r.minimumStock || 0);
            const tone = q <= 0 ? 'red' : q <= m ? 'amber' : 'green';
            return <Badge tone={tone}>{q} {r.unit || 'pcs'}</Badge>;
          } },
          { header: <button onClick={() => sortBy('sellingPrice')} className="inline-flex items-center gap-1">Price <ArrowUpDown className="h-3 w-3" /></button>, render: (r) => formatCurrency(r.sellingPrice) },
          { header: 'Status', render: (r) => <Badge tone={statusTone(r.status === 'active' ? 'Active' : 'Inactive')}>{r.status || 'active'}</Badge> },
          { header: 'Actions', render: (r) => (
            <div className="flex gap-1">
              <button onClick={() => setViewing(r)} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><Eye className="h-4 w-4" /></button>
              {canEdit && <button onClick={() => openEdit(r)} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><Pencil className="h-4 w-4" /></button>}
              {canEdit && <button onClick={() => setConfirm(r)} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>}
            </div>
          ) },
        ]}
        rows={paged}
        page={page} pageSize={pageSize} total={filtered.length} onPageChange={setPage}
        empty="No products found."
      />

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Product' : 'Add Product'} maxWidth="max-w-3xl">
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <Input label="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <div className="flex gap-2 items-end">
            <div className="flex-1"><Input label="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required /></div>
            <Button type="button" variant="secondary" onClick={() => setForm({ ...form, sku: generateSKU(form.name, categories.find(c=>c.id===form.categoryId)?.name) })}>Generate</Button>
          </div>
          <Input label="Barcode" value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} />
          <Select label="Category" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}><option value="">Select category</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
          <Select label="Supplier" value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })}><option value="">Select supplier</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
          <Select label="Warehouse" value={form.warehouseId} onChange={(e) => setForm({ ...form, warehouseId: e.target.value })}><option value="">Select warehouse</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</Select>
          <Input label="Cost Price" type="number" min="0" step="0.01" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} />
          <Input label="Selling Price" type="number" min="0" step="0.01" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} />
          <Input label="Quantity" type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
          <Input label="Minimum Stock" type="number" min="0" value={form.minimumStock} onChange={(e) => setForm({ ...form, minimumStock: e.target.value })} />
          <Input label="Unit" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></Select>
          <div className="sm:col-span-2"><Input label="Image URL" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." /></div>
          <div className="sm:col-span-2"><Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} /></div>
          <div className="sm:col-span-2 flex justify-end gap-2"><Button variant="secondary" type="button" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" loading={saving}>{editing ? 'Save Changes' : 'Create Product'}</Button></div>
        </form>
      </Modal>

      <Modal open={!!viewing} onClose={() => setViewing(null)} title="Product Details" maxWidth="max-w-2xl">
        {viewing && (
          <div className="space-y-4">
            <div className="flex gap-4">
              {viewing.imageUrl ? <img src={viewing.imageUrl} alt="" className="h-24 w-24 rounded-lg object-cover bg-slate-100" /> : <div className="flex h-24 w-24 items-center justify-center rounded-lg bg-slate-100 text-slate-400"><Package className="h-8 w-8" /></div>}
              <div>
                <h3 className="text-lg font-semibold text-slate-900">{viewing.name}</h3>
                <p className="text-sm text-slate-500">{viewing.sku} · {viewing.barcode || 'No barcode'}</p>
                <div className="mt-2 flex gap-2"><Badge tone={statusTone(viewing.status === 'active' ? 'Active' : 'Inactive')}>{viewing.status}</Badge><Badge tone={Number(viewing.quantity) <= 0 ? 'red' : Number(viewing.quantity) <= Number(viewing.minimumStock) ? 'amber' : 'green'}>{viewing.quantity} {viewing.unit}</Badge></div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-slate-500">Category:</span> <span className="font-medium text-slate-800">{viewing.categoryName || '—'}</span></div>
              <div><span className="text-slate-500">Supplier:</span> <span className="font-medium text-slate-800">{viewing.supplierName || '—'}</span></div>
              <div><span className="text-slate-500">Warehouse:</span> <span className="font-medium text-slate-800">{viewing.warehouseName || '—'}</span></div>
              <div><span className="text-slate-500">Min Stock:</span> <span className="font-medium text-slate-800">{viewing.minimumStock}</span></div>
              <div><span className="text-slate-500">Cost:</span> <span className="font-medium text-slate-800">{formatCurrency(viewing.costPrice)}</span></div>
              <div><span className="text-slate-500">Price:</span> <span className="font-medium text-slate-800">{formatCurrency(viewing.sellingPrice)}</span></div>
            </div>
            <p className="text-sm text-slate-600">{viewing.description || 'No description.'}</p>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={onDelete} loading={saving} title="Delete product" message={`Delete "${confirm?.name}"? This will remove it from Firestore and DSA indexes.`} />
    </div>
  );
}

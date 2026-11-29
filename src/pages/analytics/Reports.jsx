import { useMemo, useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card.jsx';
import Table from '../../components/common/Table.jsx';
import { useData } from '../../context/DataContext.jsx';
import { formatCurrency, formatDate } from '../../utils/constants.js';
import { exportCSV } from '../../utils/csv.js';
import { mergeSort } from '../../dsa/algorithms/Sorting.js';

export default function Reports() {
  const { products, orders, transactions, suppliers, warehouses } = useData();
  const [report, setReport] = useState('inventory');
  const [sortDir, setSortDir] = useState('desc');

  const inventoryRows = useMemo(() => products.map((p) => ({
    name: p.name, sku: p.sku, quantity: Number(p.quantity||0), min: Number(p.minimumStock||0),
    value: Number(p.quantity||0) * Number(p.costPrice||0), status: Number(p.quantity||0) <= 0 ? 'Out of Stock' : Number(p.quantity||0) <= Number(p.minimumStock||0) ? 'Low Stock' : 'OK',
  })), [products]);

  const salesRows = useMemo(() => orders.map((o) => ({ order: o.orderNumber, customer: o.customerName, date: formatDate(o.createdAt), total: Number(o.total||0), status: o.status })), [orders]);
  const lowStockRows = useMemo(() => products.filter((p) => Number(p.quantity||0) <= Number(p.minimumStock||0)), [products]);
  const txRows = useMemo(() => transactions.map((t) => ({ date: formatDate(t.createdAt), product: t.productName, type: t.type, qty: t.quantity, before: t.previousQuantity, after: t.newQuantity })), [transactions]);

  const current = { inventory: inventoryRows, sales: salesRows, 'low-stock': lowStockRows, transactions: txRows, suppliers, warehouses }[report] || [];

  // Demonstrate custom sort on report data
  const sorted = useMemo(() => {
    if (report === 'inventory') {
      const keyFn = (r) => r.value;
      const res = mergeSort(current, (a, b) => sortDir === 'asc' ? a.value - b.value : b.value - a.value);
      return res.array;
    }
    if (report === 'sales') {
      const res = mergeSort(current, (a, b) => sortDir === 'asc' ? a.total - b.total : b.total - a.total);
      return res.array;
    }
    return current;
  }, [current, report, sortDir]);

  const doExport = () => {
    const configs = {
      inventory: { file: 'inventory-report.csv', cols: [{label:'Name',value:'name'},{label:'SKU',value:'sku'},{label:'Quantity',value:'quantity'},{label:'Min',value:'min'},{label:'Value',value:'value'},{label:'Status',value:'status'}] },
      sales: { file: 'sales-report.csv', cols: [{label:'Order',value:'order'},{label:'Customer',value:'customer'},{label:'Date',value:'date'},{label:'Total',value:'total'},{label:'Status',value:'status'}] },
      'low-stock': { file: 'low-stock-report.csv', cols: [{label:'Name',value:'name'},{label:'SKU',value:'sku'},{label:'Quantity',value:'quantity'},{label:'Minimum',value:'minimumStock'}] },
      transactions: { file: 'transactions-report.csv', cols: [{label:'Date',value:'date'},{label:'Product',value:'product'},{label:'Type',value:'type'},{label:'Qty',value:'qty'},{label:'Before',value:'before'},{label:'After',value:'after'}] },
      suppliers: { file: 'suppliers-report.csv', cols: [{label:'Name',value:'name'},{label:'Email',value:'email'},{label:'Phone',value:'phone'},{label:'Contact',value:'contactPerson'}] },
      warehouses: { file: 'warehouses-report.csv', cols: [{label:'Name',value:'name'},{label:'Location',value:'location'},{label:'Capacity',value:'capacity'},{label:'Status',value:'status'}] },
    };
    const c = configs[report];
    if (c) exportCSV(c.file, sorted, c.cols);
  };

  const columns = {
    inventory: [{header:'Product',render:(r)=>r.name},{header:'SKU',render:(r)=>r.sku},{header:'Qty',render:(r)=>r.quantity},{header:'Min',render:(r)=>r.min},{header:'Value',render:(r)=>formatCurrency(r.value)},{header:'Status',render:(r)=>r.status}],
    sales: [{header:'Order',render:(r)=>r.order},{header:'Customer',render:(r)=>r.customer},{header:'Date',render:(r)=>r.date},{header:'Total',render:(r)=>formatCurrency(r.total)},{header:'Status',render:(r)=>r.status}],
    'low-stock': [{header:'Product',render:(r)=>r.name},{header:'SKU',render:(r)=>r.sku},{header:'Qty',render:(r)=>r.quantity},{header:'Minimum',render:(r)=>r.minimumStock},{header:'Supplier',render:(r)=>r.supplierName||'—'}],
    transactions: [{header:'Date',render:(r)=>r.date},{header:'Product',render:(r)=>r.product},{header:'Type',render:(r)=>r.type},{header:'Qty',render:(r)=>r.qty},{header:'Before',render:(r)=>r.before},{header:'After',render:(r)=>r.after}],
    suppliers: [{header:'Name',render:(r)=>r.name},{header:'Email',render:(r)=>r.email},{header:'Phone',render:(r)=>r.phone},{header:'Contact',render:(r)=>r.contactPerson}],
    warehouses: [{header:'Name',render:(r)=>r.name},{header:'Location',render:(r)=>r.location},{header:'Capacity',render:(r)=>r.capacity},{header:'Status',render:(r)=>r.status}],
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Reports" description="Generate and export business reports. Sorting uses custom Merge Sort." actions={<div className="flex gap-2"><select value={sortDir} onChange={(e)=>setSortDir(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option value="desc">Desc</option><option value="asc">Asc</option></select><Button variant="secondary" onClick={doExport}>Export CSV</Button></div>} />
      <div className="flex flex-wrap gap-2">
        {[['inventory','Inventory'],['sales','Sales'],['low-stock','Low Stock'],['transactions','Transactions'],['suppliers','Suppliers'],['warehouses','Warehouses']].map(([k,l]) => (
          <button key={k} onClick={() => setReport(k)} className={`rounded-lg px-3 py-2 text-sm font-medium ${report===k?'bg-primary-600 text-white':'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>{l}</button>
        ))}
      </div>
      <Card>
        <CardContent className="p-0">
          <Table columns={columns[report] || []} rows={sorted} empty="No data for this report." />
        </CardContent>
      </Card>
    </div>
  );
}

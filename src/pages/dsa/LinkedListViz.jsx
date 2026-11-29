import { useMemo, useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card.jsx';
import { Input } from '../../components/common/Input.jsx';
import { useData } from '../../context/DataContext.jsx';
import { SinglyLinkedList } from '../../dsa/linear/LinkedList.js';
import { DoublyLinkedList } from '../../dsa/linear/DoublyLinkedList.js';

function ListNodes({ items, doubly = false, highlight = -1 }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          {doubly && i === 0 && <span className="text-xs text-slate-400">NULL ←</span>}
          <div className={`rounded-lg border px-3 py-2 text-sm font-medium ${i===highlight ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-slate-200 bg-white text-slate-800'}`}>
            <div>{String(item.name ?? item)}</div>
            {item.sku && <div className="text-[10px] text-slate-400">{item.sku}</div>}
          </div>
          {i < items.length - 1 && <span className="text-slate-400">{doubly ? '⇄' : '→'}</span>}
          {!doubly && i === items.length - 1 && <span className="text-xs text-slate-400">→ NULL</span>}
          {doubly && i === items.length - 1 && <span className="text-xs text-slate-400">→ NULL</span>}
        </div>
      ))}
      {items.length === 0 && <span className="text-sm text-slate-400">Empty list</span>}
    </div>
  );
}

export default function LinkedListViz() {
  const { products } = useData();
  const [sList] = useState(() => { const l = new SinglyLinkedList(); l.fromArray(products.slice(0,6).map(p=>({id:p.id,name:p.name,sku:p.sku}))); return l; });
  const [dList] = useState(() => { const l = new DoublyLinkedList(); l.fromArray(products.slice(0,5).map(p=>({id:p.id,name:p.name,sku:p.sku}))); return l; });
  const [sItems, setSItems] = useState(sList.toArray());
  const [dItems, setDItems] = useState(dList.toArray());
  const [value, setValue] = useState('');
  const [index, setIndex] = useState('');
  const [search, setSearch] = useState('');
  const [highlight, setHighlight] = useState(-1);
  const [log, setLog] = useState([]);

  const logMsg = (m) => setLog((l) => [m, ...l].slice(0, 8));
  const sync = () => { setSItems(sList.toArray()); setDItems(dList.toArray()); };

  const sAppend = () => { if(!value) return; sList.append({name:value, sku:'MANUAL'}); sync(); logMsg(`SLL append("${value}")`); setValue(''); };
  const sPrepend = () => { if(!value) return; sList.prepend({name:value, sku:'MANUAL'}); sync(); logMsg(`SLL prepend("${value}")`); setValue(''); };
  const sInsert = () => { if(!value) return; const i=Number(index||0); sList.insertAt(i, {name:value, sku:'MANUAL'}); sync(); logMsg(`SLL insertAt(${i},"${value}")`); setValue(''); };
  const sDelete = () => { const i=Number(index); if(Number.isFinite(i)) { sList.delete(i); logMsg(`SLL delete(index ${i})`); } else if(value) { sList.delete((n)=>n.name===value); logMsg(`SLL delete("${value}")`); } sync(); };
  const sSearch = () => { const r = sList.search((n)=>String(n.name).toLowerCase().includes(search.toLowerCase())); setHighlight(r ? r.index : -1); logMsg(r ? `Found "${search}" at index ${r.index}` : `"${search}" not found`); };

  const dBegin = () => { if(!value) return; dList.insertAtBeginning({name:value}); sync(); logMsg(`DLL insertAtBeginning("${value}")`); setValue(''); };
  const dEnd = () => { if(!value) return; dList.insertAtEnd({name:value}); sync(); logMsg(`DLL insertAtEnd("${value}")`); setValue(''); };
  const dDelete = () => { if(!value) return; dList.delete((n)=>n.name===value); sync(); logMsg(`DLL delete("${value}")`); };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Linked List Visualizer" description="Singly Linked List for product catalog; Doubly Linked List for transaction navigation." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Singly Linked List (Products)</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Input placeholder="Value" value={value} onChange={(e)=>setValue(e.target.value)} className="w-40" />
              <Input placeholder="Index" value={index} onChange={(e)=>setIndex(e.target.value)} className="w-24" />
              <Button size="sm" onClick={sAppend}>Append</Button>
              <Button size="sm" variant="secondary" onClick={sPrepend}>Prepend</Button>
              <Button size="sm" variant="secondary" onClick={sInsert}>InsertAt</Button>
              <Button size="sm" variant="danger" onClick={sDelete}>Delete</Button>
            </div>
            <div className="flex gap-2"><Input placeholder="Search name" value={search} onChange={(e)=>setSearch(e.target.value)} className="w-40" /><Button size="sm" variant="secondary" onClick={sSearch}>Search</Button></div>
            <ListNodes items={sItems} highlight={highlight} />
            <div className="text-xs text-slate-500">Size: {sList.size()} | Time: append O(n), prepend O(1), insertAt O(n), delete/search O(n) | Space: O(n)</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Doubly Linked List (Transactions)</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Input placeholder="Value" value={value} onChange={(e)=>setValue(e.target.value)} className="w-40" />
              <Button size="sm" onClick={dBegin}>InsertAtBeginning</Button>
              <Button size="sm" variant="secondary" onClick={dEnd}>InsertAtEnd</Button>
              <Button size="sm" variant="danger" onClick={dDelete}>Delete</Button>
            </div>
            <ListNodes items={dItems} doubly />
            <div className="flex gap-2 text-xs text-slate-500"><span>Forward: {dList.traverseForward().map(x=>x.name||x).join(' → ') || '—'}</span></div>
            <div className="flex gap-2 text-xs text-slate-500"><span>Backward: {dList.traverseBackward().map(x=>x.name||x).join(' → ') || '—'}</span></div>
            <div className="text-xs text-slate-500">Size: {dList.size()} | Time: insert ends O(1), delete/search O(n) | Space: O(n)</div>
          </CardContent>
        </Card>
      </div>
      <Card><CardHeader><CardTitle>Operation Log</CardTitle></CardHeader><CardContent><ul className="space-y-1 text-sm text-slate-600">{log.map((l,i)=><li key={i}>• {l}</li>)}{log.length===0&&<li className="text-slate-400">No operations yet.</li>}</ul></CardContent></Card>
    </div>
  );
}

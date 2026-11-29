import { useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card.jsx';
import { Input } from '../../components/common/Input.jsx';
import { Queue } from '../../dsa/linear/Queue.js';
import { useData } from '../../context/DataContext.jsx';

export default function QueueViz() {
  const { dsa } = useData();
  const [queue] = useState(() => { const q = new Queue(); ['Order A','Order B','Order C'].forEach(x=>q.enqueue(x)); return q; });
  const [items, setItems] = useState(queue.toArray());
  const [value, setValue] = useState('');
  const [log, setLog] = useState([]);
  const sync = () => setItems(queue.toArray());
  const push = (m) => setLog((l)=>[m,...l].slice(0,8));

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Queue Visualizer" description="FIFO Queue. Used for order processing in StockSphere." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Queue Operations</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2"><Input value={value} onChange={(e)=>setValue(e.target.value)} placeholder="Order/Value" className="w-40" /><Button size="sm" onClick={()=>{if(!value)return; queue.enqueue(value); sync(); push(`enqueue("${value}")`); setValue('');}}>Enqueue</Button><Button size="sm" variant="secondary" onClick={()=>{const v=queue.dequeue(); sync(); push(v!==null?`dequeue() → ${v}`:'dequeue() → empty');}}>Dequeue</Button><Button size="sm" variant="secondary" onClick={()=>push(`front() → ${queue.front() ?? 'empty'}`)}>Front</Button></div>
            <div className="flex items-center gap-2 overflow-x-auto rounded-lg bg-slate-50 p-4 min-h-[88px]">
              <span className="text-xs text-slate-400">Front →</span>
              {items.map((item, i) => (
                <div key={i} className={`shrink-0 rounded border px-3 py-2 text-sm font-medium ${i===0?'border-primary-500 bg-primary-50 text-primary-700':'border-slate-200 bg-white'}`}>{String(item)}</div>
              ))}
              <span className="text-xs text-slate-400">← Rear</span>
              {items.length===0 && <span className="text-sm text-slate-400">Queue is empty</span>}
            </div>
            <div className="text-xs text-slate-500">Size: {queue.size()} | isEmpty: {String(queue.isEmpty())} | Time: enqueue/dequeue/front O(1) | Space: O(n)</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Live Order Queue (FIFO)</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-slate-600">Pending/Processing orders from the application, ordered by creation time (FIFO).</p>
            <div className="space-y-2">
              {dsa.orderQueue.toArray().map((o, i) => (
                <div key={o.id || i} className={`rounded border px-3 py-2 text-sm ${i===0?'border-primary-500 bg-primary-50':'border-slate-200 bg-white'}`}>
                  <span className="font-medium">{o.orderNumber || o.id}</span> — {o.customerName} — {o.status} {i===0 && <span className="text-xs text-primary-600 ml-2">Front</span>}
                </div>
              ))}
              {dsa.orderQueue.size()===0 && <div className="text-sm text-slate-400">No orders in queue.</div>}
            </div>
          </CardContent>
        </Card>
      </div>
      <Card><CardHeader><CardTitle>Log</CardTitle></CardHeader><CardContent><ul className="text-sm text-slate-600 space-y-1">{log.map((l,i)=><li key={i}>• {l}</li>)}{log.length===0&&<li className="text-slate-400">No operations.</li>}</ul></CardContent></Card>
    </div>
  );
}

import { useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card.jsx';
import { Input } from '../../components/common/Input.jsx';
import { Stack } from '../../dsa/linear/Stack.js';
import { useData } from '../../context/DataContext.jsx';

export default function StackViz() {
  const { dsa, undoLastInventoryChange } = useData();
  const [stack] = useState(() => { const s = new Stack(); ['Item A','Item B','Item C'].forEach(x=>s.push(x)); return s; });
  const [items, setItems] = useState(stack.toArray());
  const [value, setValue] = useState('');
  const [log, setLog] = useState([]);
  const sync = () => setItems(stack.toArray());
  const push = (msg) => setLog((l)=>[msg,...l].slice(0,8));

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Stack Visualizer" description="LIFO Stack. Used for inventory undo operations in StockSphere." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Stack Operations</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2"><Input value={value} onChange={(e)=>setValue(e.target.value)} placeholder="Value" className="w-40" /><Button size="sm" onClick={()=>{if(!value)return; stack.push(value); sync(); push(`push("${value}")`); setValue('');}}>Push</Button><Button size="sm" variant="secondary" onClick={()=>{const v=stack.pop(); sync(); push(v!==null?`pop() → ${v}`:'pop() → empty');}}>Pop</Button><Button size="sm" variant="secondary" onClick={()=>push(`peek() → ${stack.peek() ?? 'empty'}`)}>Peek</Button></div>
            <div className="flex flex-col-reverse gap-2 rounded-lg bg-slate-50 p-4 min-h-[200px]">
              {items.map((item, i) => (
                <div key={i} className={`rounded border px-3 py-2 text-sm font-medium ${i===items.length-1?'border-primary-500 bg-primary-50 text-primary-700':'border-slate-200 bg-white'}`}>{String(item)} {i===items.length-1 && <span className="text-xs text-primary-500 ml-2">← top</span>}</div>
              ))}
              {items.length===0 && <div className="text-sm text-slate-400 text-center">Stack is empty</div>}
            </div>
            <div className="text-xs text-slate-500">Size: {stack.size()} | isEmpty: {String(stack.isEmpty())} | Time: push/pop/peek O(1) | Space: O(n)</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Inventory Undo Stack (Live)</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-600">This shows the real undo stack used by inventory adjustments. Perform a stock adjustment in Inventory, then undo here.</p>
            <Button variant="secondary" onClick={async()=>{try{await undoLastInventoryChange(); push('Undid last inventory change');}catch(e){push(e.message);}}}>Undo Last Inventory Change</Button>
            <div className="space-y-2">
              {dsa.undoStack.toArray().slice().reverse().map((a, i) => (
                <div key={i} className="rounded border border-slate-200 bg-white px-3 py-2 text-xs"><span className="font-medium">{a.type}</span> qty {a.quantity} on product {a.productId?.slice(0,8)} ({new Date(a.timestamp).toLocaleTimeString()})</div>
              ))}
              {dsa.undoStack.size()===0 && <div className="text-sm text-slate-400">Undo stack is empty.</div>}
            </div>
          </CardContent>
        </Card>
      </div>
      <Card><CardHeader><CardTitle>Log</CardTitle></CardHeader><CardContent><ul className="text-sm text-slate-600 space-y-1">{log.map((l,i)=><li key={i}>• {l}</li>)}{log.length===0&&<li className="text-slate-400">No operations.</li>}</ul></CardContent></Card>
    </div>
  );
}

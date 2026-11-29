import { useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card.jsx';
import { Input } from '../../components/common/Input.jsx';
import { MinHeap } from '../../dsa/heaps/MinHeap.js';
import { MaxHeap } from '../../dsa/heaps/MaxHeap.js';
import { useData } from '../../context/DataContext.jsx';

function HeapTree({ heap, type }) {
  const arr = heap.toArray();
  const width = Math.max(400, Math.pow(2, Math.floor(Math.log2(arr.length||1))+1) * 50);
  const nodes = arr.map((v, i) => {
    const level = Math.floor(Math.log2(i + 1));
    const levelStart = Math.pow(2, level) - 1;
    const posInLevel = i - levelStart;
    const itemsInLevel = Math.pow(2, level);
    const x = ((posInLevel + 0.5) / itemsInLevel) * width;
    const y = level * 70 + 40;
    return { i, v, x, y };
  });
  const height = Math.max(160, (Math.max(0,...nodes.map(n=>n.y)) + 60));
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full rounded-lg bg-slate-50 border border-slate-100" style={{minHeight:160}}>
      {nodes.map((n) => {
        const left = 2*n.i+1, right = 2*n.i+2;
        return <g key={`e${n.i}`}>
          {left < nodes.length && <line x1={n.x} y1={n.y} x2={nodes[left].x} y2={nodes[left].y} stroke="#94a3b8" strokeWidth="2" />}
          {right < nodes.length && <line x1={n.x} y1={n.y} x2={nodes[right].x} y2={nodes[right].y} stroke="#94a3b8" strokeWidth="2" />}
        </g>;
      })}
      {nodes.map((n) => (
        <g key={n.i}>
          <circle cx={n.x} cy={n.y} r="20" fill={n.i===0?'#2563eb':'#fff'} stroke={n.i===0?'#1d4ed8':'#64748b'} strokeWidth="2" />
          <text x={n.x} y={n.y+4} textAnchor="middle" fontSize="10" fill={n.i===0?'#fff':'#0f172a'}>{n.v?.priority ?? n.v}</text>
        </g>
      ))}
    </svg>
  );
}

export default function HeapViz() {
  const { products } = useData();
  const [minHeap] = useState(() => { const h = new MinHeap((a,b)=>a.priority-b.priority); [5,3,8,1,6,9,2].forEach(n=>h.insert({priority:n, label:n})); return h; });
  const [maxHeap] = useState(() => { const h = new MaxHeap((a,b)=>b.priority-a.priority); [5,3,8,1,6,9,2].forEach(n=>h.insert({priority:n, label:n})); return h; });
  const [val, setVal] = useState('');
  const [tick, setTick] = useState(0);
  const [log, setLog] = useState([]);
  const refresh = () => setTick(t=>t+1);
  const push = (m) => setLog(l=>[m,...l].slice(0,8));
  const n = Number(val);

  const liveMin = new MinHeap((a,b)=>a.priority-b.priority);
  liveMin.buildHeap(products.map(p => ({ priority: Number(p.minimumStock||0)>0 ? Number(p.quantity||0)/Number(p.minimumStock||0) : 999, name: p.name, quantity: p.quantity })));
  const liveMax = new MaxHeap((a,b)=>b.priority-a.priority);
  // use quantity*selling as proxy or just quantity; better use sales from orders in context not here; show by quantity as demo
  liveMax.buildHeap(products.map(p => ({ priority: Number(p.quantity||0)*Number(p.sellingPrice||0), name: p.name, value: Number(p.quantity||0)*Number(p.sellingPrice||0) })));

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Heap Visualizer" description="Min-Heap for low-stock priority, Max-Heap for top value/selling products." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Min-Heap</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2"><Input value={val} onChange={(e)=>setVal(e.target.value)} placeholder="Number" className="w-28" /><Button size="sm" onClick={()=>{if(!Number.isFinite(n))return; minHeap.insert({priority:n,label:n}); refresh(); push(`MinHeap insert(${n})`);}}>Insert</Button><Button size="sm" variant="secondary" onClick={()=>{const v=minHeap.extractMin(); refresh(); push(`extractMin() → ${v?.priority ?? 'empty'}`);}}>Extract Min</Button><Button size="sm" variant="secondary" onClick={()=>push(`peek() → ${minHeap.peek()?.priority ?? 'empty'}`)}>Peek</Button></div>
            <HeapTree heap={minHeap} type="min" />
            <div className="text-xs text-slate-500">Array: [{minHeap.toArray().map(x=>x.priority).join(', ')}] | Time: insert/extract/heapify O(log n), buildHeap O(n)</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Max-Heap</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2"><Input value={val} onChange={(e)=>setVal(e.target.value)} placeholder="Number" className="w-28" /><Button size="sm" onClick={()=>{if(!Number.isFinite(n))return; maxHeap.insert({priority:n,label:n}); refresh(); push(`MaxHeap insert(${n})`);}}>Insert</Button><Button size="sm" variant="secondary" onClick={()=>{const v=maxHeap.extractMax(); refresh(); push(`extractMax() → ${v?.priority ?? 'empty'}`);}}>Extract Max</Button><Button size="sm" variant="secondary" onClick={()=>push(`peek() → ${maxHeap.peek()?.priority ?? 'empty'}`)}>Peek</Button></div>
            <HeapTree heap={maxHeap} type="max" />
            <div className="text-xs text-slate-500">Array: [{maxHeap.toArray().map(x=>x.priority).join(', ')}]</div>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card><CardHeader><CardTitle>Live Low Stock Priority (Min-Heap)</CardTitle></CardHeader><CardContent className="text-sm text-slate-600 space-y-1">{liveMin.toArray().slice(0,8).map((x,i)=><div key={i}>{i===0?'★ ':''}{x.name} — qty {x.quantity} (priority {Number(x.priority).toFixed(2)})</div>)}{liveMin.size()===0&&<div className="text-slate-400">No products.</div>}</CardContent></Card>
        <Card><CardHeader><CardTitle>Live Highest Inventory Value (Max-Heap)</CardTitle></CardHeader><CardContent className="text-sm text-slate-600 space-y-1">{liveMax.toArray().slice(0,8).map((x,i)=><div key={i}>{i===0?'★ ':''}{x.name} — Rs {Number(x.value).toLocaleString('en-PK')}</div>)}{liveMax.size()===0&&<div className="text-slate-400">No products.</div>}</CardContent></Card>
      </div>
      <Card><CardHeader><CardTitle>Log</CardTitle></CardHeader><CardContent><ul className="text-sm text-slate-600 space-y-1">{log.map((l,i)=><li key={i}>• {l}</li>)}{log.length===0&&<li className="text-slate-400">No operations.</li>}</ul></CardContent></Card>
    </div>
  );
}

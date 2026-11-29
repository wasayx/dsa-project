import { useMemo, useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card.jsx';
import { Input } from '../../components/common/Input.jsx';
import { AVLTree } from '../../dsa/trees/AVLTree.js';

function layoutAVL(root, getBalance) {
  const nodes = []; const edges = []; let xCounter = 0;
  function inorder(node, depth) {
    if (!node) return null;
    const left = inorder(node.left, depth + 1);
    const cur = { key: node.key, height: node.height, balance: getBalance(node), x: xCounter * 70 + 40, y: depth * 75 + 40 };
    xCounter += 1;
    nodes.push(cur);
    const right = inorder(node.right, depth + 1);
    if (left) edges.push({ from: cur, to: left });
    if (right) edges.push({ from: cur, to: right });
    return cur;
  }
  inorder(root, 0);
  return { nodes, edges, width: Math.max(400, xCounter * 70 + 40), height: Math.max(220, (Math.max(0,...nodes.map(n=>n.y)) + 60)) };
}

export default function AVLViz() {
  const [tree] = useState(() => { const t = new AVLTree((a,b)=>Number(a)-Number(b)); [30,20,40,10,25,35,50,5].forEach(n=>t.insert(n,n)); return t; });
  const [tick, setTick] = useState(0);
  const [value, setValue] = useState('');
  const [log, setLog] = useState([]);
  const refresh = () => setTick(t=>t+1);
  const push = (m) => setLog(l=>[m,...l].slice(0,10));

  const insert = () => { const n = Number(value); if(!Number.isFinite(n)) return; tree.insert(n, n); refresh(); push(`insert(${n}) rotations: ${tree.rotationLog.map(r=>r.type).join(', ') || 'none'}`); setValue(''); };
  const del = () => { const n = Number(value); if(!Number.isFinite(n)) return; tree.delete(n); refresh(); push(`delete(${n}) rotations: ${tree.rotationLog.map(r=>r.type).join(', ') || 'none'}`); setValue(''); };
  const search = () => { const n = Number(value); const r = tree.search(n); push(r ? `search(${n}) found (h=${r.height})` : `search(${n}) not found`); };

  const { nodes, edges, width, height } = useMemo(() => layoutAVL(tree.root, (n)=>tree.getBalance(n)), [tick]);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="AVL Tree Visualizer" description="Self-balancing BST with LL, RR, LR, RL rotations. Used for balanced product indexing." />
      <Card>
        <CardHeader><CardTitle>Controls</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Input value={value} onChange={(e)=>setValue(e.target.value)} placeholder="Numeric key" className="w-40" />
            <Button size="sm" onClick={insert}>Insert</Button>
            <Button size="sm" variant="secondary" onClick={search}>Search</Button>
            <Button size="sm" variant="danger" onClick={del}>Delete</Button>
            <Button size="sm" variant="secondary" onClick={()=>{[10,20,30,40,50,25].forEach(n=>tree.insert(n,n)); refresh(); push('Loaded LL/RR demo sequence');}}>Demo Rotations</Button>
          </div>
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full rounded-lg bg-slate-50 border border-slate-100" style={{minHeight:220}}>
            {edges.map((e,i)=><line key={i} x1={e.from.x} y1={e.from.y} x2={e.to.x} y2={e.to.y} stroke="#94a3b8" strokeWidth="2" />)}
            {nodes.map((n,i)=>(
              <g key={i}>
                <circle cx={n.x} cy={n.y} r="22" fill="#fff" stroke="#2563eb" strokeWidth="2" />
                <text x={n.x} y={n.y+4} textAnchor="middle" fontSize="11" fill="#0f172a" fontWeight="600">{n.key}</text>
                <text x={n.x} y={n.y-28} textAnchor="middle" fontSize="9" fill="#64748b">h:{n.height} b:{n.balance}</text>
              </g>
            ))}
          </svg>
          <div className="text-sm text-slate-600"><span className="font-medium">Inorder:</span> {tree.inorder().map(n=>n.key).join(', ')}</div>
          <div className="text-sm text-slate-600"><span className="font-medium">Last rotations:</span> {tree.rotationLog.length ? tree.rotationLog.map(r=>`${r.type} @ ${r.at}`).join('; ') : 'None'}</div>
          <div className="text-xs text-slate-500">Time: insert/search/delete O(log n) | Space: O(n) | Rotations: LL, RR, LR, RL</div>
        </CardContent>
      </Card>
      <Card><CardHeader><CardTitle>Operation Log</CardTitle></CardHeader><CardContent><ul className="text-sm text-slate-600 space-y-1">{log.map((l,i)=><li key={i}>• {l}</li>)}{log.length===0&&<li className="text-slate-400">No operations.</li>}</ul></CardContent></Card>
    </div>
  );
}

import { useMemo, useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card.jsx';
import { Input } from '../../components/common/Input.jsx';
import { BinarySearchTree } from '../../dsa/trees/BST.js';

function layoutTree(root) {
  const nodes = []; const edges = [];
  let xCounter = 0;
  function walk(node, depth, parentPos) {
    if (!node) return;
    walk(node.left, depth + 1);
    const pos = { id: `${node.key}-${depth}-${xCounter}`, key: node.key, value: node.value, x: xCounter * 60 + 40, y: depth * 70 + 40 };
    xCounter += 1;
    nodes.push(pos);
    if (parentPos) edges.push({ from: parentPos, to: pos });
    const myPos = pos;
    walk(node.right, depth + 1, myPos);
    // fix edges for left child - easier approach: do a second pass
  }
  // simpler layout
  nodes.length = 0; edges.length = 0; xCounter = 0;
  const posMap = new Map();
  function inorder(node, depth) {
    if (!node) return null;
    const left = inorder(node.left, depth + 1);
    const cur = { key: node.key, value: node.value, x: xCounter * 60 + 40, y: depth * 70 + 40 };
    xCounter += 1;
    nodes.push(cur);
    posMap.set(node, cur);
    const right = inorder(node.right, depth + 1);
    if (left) edges.push({ from: cur, to: left });
    if (right) edges.push({ from: cur, to: right });
    return cur;
  }
  inorder(root, 0);
  const width = Math.max(400, xCounter * 60 + 40);
  const height = Math.max(200, (Math.max(0,...nodes.map(n=>n.y)) + 60));
  return { nodes, edges, width, height };
}

function TreeSVG({ root, highlight }) {
  const { nodes, edges, width, height } = useMemo(() => layoutTree(root), [root]);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full rounded-lg bg-slate-50 border border-slate-100" style={{minHeight: 220}}>
      {edges.map((e, i) => <line key={i} x1={e.from.x} y1={e.from.y} x2={e.to.x} y2={e.to.y} stroke="#94a3b8" strokeWidth="2" />)}
      {nodes.map((n, i) => (
        <g key={i}>
          <circle cx={n.x} cy={n.y} r="20" fill={String(n.key)===String(highlight)?'#2563eb':'#fff'} stroke={String(n.key)===String(highlight)?'#1d4ed8':'#64748b'} strokeWidth="2" />
          <text x={n.x} y={n.y+4} textAnchor="middle" fontSize="10" fill={String(n.key)===String(highlight)?'#fff':'#0f172a'}>{String(n.key).slice(0,6)}</text>
        </g>
      ))}
    </svg>
  );
}

export default function BSTViz() {
  const [tree] = useState(() => { const t = new BinarySearchTree((a,b)=>String(a).localeCompare(String(b))); ['Mango','Apple','Peach','Banana','Grape','Orange','Kiwi'].forEach(v=>t.insert(v.toLowerCase(), {name:v})); return t; });
  const [tick, setTick] = useState(0);
  const [value, setValue] = useState('');
  const [highlight, setHighlight] = useState(null);
  const [log, setLog] = useState([]);
  const refresh = () => setTick(t=>t+1);
  const push = (m) => setLog(l=>[m,...l].slice(0,8));

  const insert = () => { if(!value) return; tree.insert(value.toLowerCase(), {name:value}); refresh(); push(`insert("${value}")`); setValue(''); };
  const search = () => { const n = tree.search(value.toLowerCase()); setHighlight(n ? n.key : 'NOT_FOUND'); push(n ? `search("${value}") → found` : `search("${value}") → not found`); };
  const del = () => { tree.delete(value.toLowerCase()); refresh(); push(`delete("${value}")`); setValue(''); };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="BST Visualizer" description="Binary Search Tree for product indexing. Supports insert, search, delete, and traversals." />
      <Card>
        <CardHeader><CardTitle>Controls</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Input value={value} onChange={(e)=>setValue(e.target.value)} placeholder="Key (e.g. apple)" className="w-48" />
            <Button size="sm" onClick={insert}>Insert</Button>
            <Button size="sm" variant="secondary" onClick={search}>Search</Button>
            <Button size="sm" variant="danger" onClick={del}>Delete</Button>
          </div>
          <TreeSVG root={tree.root} highlight={highlight} />
          <div className="grid gap-2 text-sm text-slate-600 sm:grid-cols-3">
            <div><span className="font-medium">Inorder:</span> {tree.inorder().map(n=>n.key).join(', ')}</div>
            <div><span className="font-medium">Preorder:</span> {tree.preorder().map(n=>n.key).join(', ')}</div>
            <div><span className="font-medium">Postorder:</span> {tree.postorder().map(n=>n.key).join(', ')}</div>
          </div>
          <div className="text-xs text-slate-500">Time: insert/search/delete O(h) avg O(log n), worst O(n) | Space: O(n)</div>
        </CardContent>
      </Card>
      <Card><CardHeader><CardTitle>Log</CardTitle></CardHeader><CardContent><ul className="text-sm text-slate-600 space-y-1">{log.map((l,i)=><li key={i}>• {l}</li>)}{log.length===0&&<li className="text-slate-400">No operations.</li>}</ul></CardContent></Card>
    </div>
  );
}

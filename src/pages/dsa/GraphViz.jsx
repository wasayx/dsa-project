import { useMemo, useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card.jsx';
import { Input, Select } from '../../components/common/Input.jsx';
import { Graph } from '../../dsa/graphs/Graph.js';
import { dijkstra } from '../../dsa/graphs/Dijkstra.js';

export default function GraphViz() {
  const [graph] = useState(() => {
    const g = new Graph();
    ['A','B','C','D','E'].forEach(v => g.addVertex(v, { label: v }));
    [['A','B',4],['A','C',2],['B','C',1],['B','D',5],['C','D',8],['C','E',10],['D','E',2]].forEach(([a,b,w])=>g.addEdge(a,b,w));
    return g;
  });
  const [tick, setTick] = useState(0);
  const [vertex, setVertex] = useState('');
  const [from, setFrom] = useState('A');
  const [to, setTo] = useState('B');
  const [weight, setWeight] = useState(1);
  const [start, setStart] = useState('A');
  const [end, setEnd] = useState('E');
  const [result, setResult] = useState(null);
  const [log, setLog] = useState([]);
  const refresh = () => setTick(t=>t+1);
  const push = (m) => setLog(l=>[m,...l].slice(0,8));

  const vertices = graph.getVertices();
  const edges = graph.getEdges();
  const pos = useMemo(() => {
    const map = {};
    vertices.forEach((v, i) => { const a = (2*Math.PI*i)/Math.max(vertices.length,1); map[v.id] = { x: 220+140*Math.cos(a), y: 170+140*Math.sin(a) }; });
    return map;
  }, [tick, vertices.length]);

  const inPath = new Set(result?.path || []);
  const pathEdges = new Set();
  if (result?.path) for (let i=0;i<result.path.length-1;i++) pathEdges.add([result.path[i],result.path[i+1]].sort().join('__'));

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Graph Visualizer" description="Custom adjacency-list graph with BFS, DFS, and Dijkstra shortest path." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Graph</CardTitle></CardHeader>
          <CardContent>
            <svg viewBox="0 0 440 340" className="w-full rounded-lg bg-slate-50 border border-slate-100">
              {edges.map((e,i) => { const a=pos[e.from], b=pos[e.to]; if(!a||!b) return null; const onPath=pathEdges.has([e.from,e.to].sort().join('__')); return <g key={i}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={onPath?'#2563eb':'#cbd5e1'} strokeWidth={onPath?3:1.5}/><text x={(a.x+b.x)/2} y={(a.y+b.y)/2-5} fontSize="10" fill="#64748b" textAnchor="middle">{e.weight}</text></g>; })}
              {vertices.map((v) => { const p=pos[v.id]; if(!p) return null; const onPath=inPath.has(v.id); return <g key={v.id}><circle cx={p.x} cy={p.y} r="22" fill={onPath?'#2563eb':'#fff'} stroke={onPath?'#1d4ed8':'#64748b'} strokeWidth="2"/><text x={p.x} y={p.y+4} textAnchor="middle" fontSize="12" fill={onPath?'#fff':'#0f172a'}>{v.id}</text></g>; })}
            </svg>
          </CardContent>
        </Card>
        <div className="space-y-4">
          <Card><CardHeader><CardTitle>Modify Graph</CardTitle></CardHeader><CardContent className="space-y-3">
            <div className="flex gap-2"><Input value={vertex} onChange={(e)=>setVertex(e.target.value.toUpperCase())} placeholder="Vertex" className="w-24" /><Button size="sm" onClick={()=>{if(!vertex)return; graph.addVertex(vertex,{label:vertex}); refresh(); push(`addVertex(${vertex})`); setVertex('');}}>Add Vertex</Button></div>
            <div className="grid grid-cols-3 gap-2"><Input value={from} onChange={(e)=>setFrom(e.target.value.toUpperCase())} placeholder="From" /><Input value={to} onChange={(e)=>setTo(e.target.value.toUpperCase())} placeholder="To" /><Input type="number" value={weight} onChange={(e)=>setWeight(e.target.value)} placeholder="W" /></div>
            <Button size="sm" variant="secondary" onClick={()=>{graph.addEdge(from,to,Number(weight||1)); refresh(); push(`addEdge(${from},${to},${weight})`);}}>Add/Update Edge</Button>
          </CardContent></Card>
          <Card><CardHeader><CardTitle>Traversals & Dijkstra</CardTitle></CardHeader><CardContent className="space-y-3">
            <div className="flex gap-2 flex-wrap"><Input value={start} onChange={(e)=>setStart(e.target.value.toUpperCase())} className="w-20" placeholder="Start" /><Button size="sm" variant="secondary" onClick={()=>{const r=graph.BFS(start); setResult({path:[], distance:Infinity, traversal:`BFS: ${r.join(' → ')}`}); push(`BFS(${start}) → ${r.join(',')}`);}}>BFS</Button><Button size="sm" variant="secondary" onClick={()=>{const r=graph.DFS(start); setResult({path:[], distance:Infinity, traversal:`DFS: ${r.join(' → ')}`}); push(`DFS(${start}) → ${r.join(',')}`);}}>DFS</Button></div>
            <div className="flex gap-2 flex-wrap"><Input value={start} onChange={(e)=>setStart(e.target.value.toUpperCase())} className="w-20" placeholder="Src" /><Input value={end} onChange={(e)=>setEnd(e.target.value.toUpperCase())} className="w-20" placeholder="Dst" /><Button size="sm" onClick={()=>{const r=dijkstra(graph,start,end); setResult(r); push(`Dijkstra(${start},${end}) dist=${r.distance}`);}}>Dijkstra</Button></div>
            {result && <div className="rounded bg-slate-50 p-3 text-sm">{result.traversal && <div>{result.traversal}</div>}{result.path?.length>0 && <><div><span className="text-slate-500">Path:</span> {result.path.join(' → ')}</div><div><span className="text-slate-500">Distance:</span> {result.distance}</div></>}{result.distance===Infinity && !result.traversal && <div className="text-red-600">No path</div>}</div>}
          </CardContent></Card>
        </div>
      </div>
      <Card><CardHeader><CardTitle>Complexity & Log</CardTitle></CardHeader><CardContent><div className="text-xs text-slate-500 mb-2">BFS/DFS: O(V+E) time, O(V) space | Dijkstra (array min): O(V²) time, O(V) space</div><ul className="text-sm text-slate-600 space-y-1">{log.map((l,i)=><li key={i}>• {l}</li>)}</ul></CardContent></Card>
    </div>
  );
}

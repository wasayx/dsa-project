import { useMemo, useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card.jsx';
import { Input, Select } from '../../components/common/Input.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { dijkstra } from '../../dsa/graphs/Dijkstra.js';
import { Graph } from '../../dsa/graphs/Graph.js';

export default function WarehouseNetwork() {
  const { warehouses, updateRecord } = useData();
  const toast = useToast();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [weight, setWeight] = useState(1);
  const [src, setSrc] = useState('');
  const [dst, setDst] = useState('');
  const [pathResult, setPathResult] = useState(null);
  const [bfsStart, setBfsStart] = useState('');
  const [dfsStart, setDfsStart] = useState('');
  const [traversal, setTraversal] = useState(null);

  const graph = useMemo(() => {
    const g = new Graph();
    warehouses.forEach((w) => g.addVertex(w.id, w));
    warehouses.forEach((w) => (w.connections || []).forEach((c) => {
      if (g.vertices.has(c.to)) g.addEdge(w.id, c.to, Number(c.weight || 1));
    }));
    return g;
  }, [warehouses]);

  const edges = graph.getEdges();

  const addConnection = async () => {
    if (!from || !to || from === to) return toast.error('Select two different warehouses');
    const w = warehouses.find((x) => x.id === from);
    if (!w) return;
    const connections = [...(w.connections || []).filter((c) => c.to !== to), { to, weight: Number(weight || 1) }];
    try {
      await updateRecord('warehouses', from, { connections });
      // also add reverse for undirected consistency in storage
      const w2 = warehouses.find((x) => x.id === to);
      if (w2) {
        const c2 = [...(w2.connections || []).filter((c) => c.to !== from), { to: from, weight: Number(weight || 1) }];
        await updateRecord('warehouses', to, { connections: c2 });
      }
      toast.success('Connection added');
    } catch (e) { toast.error(e.message); }
  };

  const runDijkstra = () => {
    if (!src || !dst) return toast.error('Select source and destination');
    const res = dijkstra(graph, src, dst);
    setPathResult(res);
  };

  const runBFS = () => {
    if (!bfsStart) return;
    setTraversal({ type: 'BFS', order: graph.BFS(bfsStart) });
  };
  const runDFS = () => {
    if (!dfsStart) return;
    setTraversal({ type: 'DFS', order: graph.DFS(dfsStart) });
  };

  const name = (id) => warehouses.find((w) => w.id === id)?.name || id;

  // Simple SVG visualization
  const nodes = warehouses.map((w, i) => {
    const angle = (2 * Math.PI * i) / Math.max(warehouses.length, 1);
    const r = 140;
    const cx = 220 + r * Math.cos(angle);
    const cy = 180 + r * Math.sin(angle);
    return { ...w, cx, cy };
  });
  const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const inPath = new Set(pathResult?.path || []);
  const pathEdges = new Set();
  if (pathResult?.path) for (let i = 0; i < pathResult.path.length - 1; i++) pathEdges.add([pathResult.path[i], pathResult.path[i+1]].sort().join('__'));

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Warehouse Network" description="Graph-based warehouse connectivity with BFS, DFS, and Dijkstra shortest path." />

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Network Graph</CardTitle></CardHeader>
          <CardContent>
            <svg viewBox="0 0 440 360" className="w-full rounded-lg bg-slate-50 border border-slate-100">
              {edges.map((e, i) => {
                const a = nodeById[e.from], b = nodeById[e.to];
                if (!a || !b) return null;
                const key = [e.from, e.to].sort().join('__');
                const onPath = pathEdges.has(key);
                return <g key={i}>
                  <line x1={a.cx} y1={a.cy} x2={b.cx} y2={b.cy} stroke={onPath ? '#2563eb' : '#cbd5e1'} strokeWidth={onPath ? 3 : 1.5} />
                  <text x={(a.cx+b.cx)/2} y={(a.cy+b.cy)/2 - 4} fontSize="10" fill="#64748b" textAnchor="middle">{e.weight}</text>
                </g>;
              })}
              {nodes.map((n) => (
                <g key={n.id}>
                  <circle cx={n.cx} cy={n.cy} r="22" fill={inPath.has(n.id) ? '#2563eb' : '#fff'} stroke={inPath.has(n.id) ? '#1d4ed8' : '#94a3b8'} strokeWidth="2" />
                  <text x={n.cx} y={n.cy+4} textAnchor="middle" fontSize="9" fill={inPath.has(n.id) ? '#fff' : '#334155'}>{(n.name || '').slice(0,8)}</text>
                </g>
              ))}
            </svg>
            <div className="mt-3 text-xs text-slate-500">Vertices: {warehouses.length} · Edges: {edges.length}</div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Add Connection</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Select label="From" value={from} onChange={(e) => setFrom(e.target.value)}><option value="">Select</option>{warehouses.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</Select>
                <Select label="To" value={to} onChange={(e) => setTo(e.target.value)}><option value="">Select</option>{warehouses.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</Select>
              </div>
              <Input label="Weight (distance/cost)" type="number" min="1" value={weight} onChange={(e) => setWeight(e.target.value)} />
              <Button onClick={addConnection}>Add / Update Edge</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Dijkstra Shortest Path</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Select label="Source" value={src} onChange={(e) => setSrc(e.target.value)}><option value="">Select</option>{warehouses.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</Select>
                <Select label="Destination" value={dst} onChange={(e) => setDst(e.target.value)}><option value="">Select</option>{warehouses.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</Select>
              </div>
              <Button onClick={runDijkstra}>Find Shortest Route</Button>
              {pathResult && (
                <div className="rounded-lg bg-slate-50 p-3 text-sm">
                  {pathResult.distance === Infinity ? <span className="text-red-600">No path found.</span> : <>
                    <div><span className="text-slate-500">Distance:</span> <span className="font-semibold">{pathResult.distance}</span></div>
                    <div><span className="text-slate-500">Path:</span> <span className="font-medium">{pathResult.path.map(name).join(' → ')}</span></div>
                  </>}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>BFS / DFS Traversal</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Select label="BFS Start" value={bfsStart} onChange={(e)=>setBfsStart(e.target.value)}><option value="">Select</option>{warehouses.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</Select>
                <Select label="DFS Start" value={dfsStart} onChange={(e)=>setDfsStart(e.target.value)}><option value="">Select</option>{warehouses.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</Select>
              </div>
              <div className="flex gap-2"><Button variant="secondary" onClick={runBFS}>Run BFS</Button><Button variant="secondary" onClick={runDFS}>Run DFS</Button></div>
              {traversal && <div className="rounded-lg bg-slate-50 p-3 text-sm"><span className="font-medium">{traversal.type} Order:</span> {traversal.order.map(name).join(' → ')}</div>}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

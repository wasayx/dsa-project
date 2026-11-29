import { useMemo, useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card.jsx';
import { Input, Select } from '../../components/common/Input.jsx';
import { sortingAlgorithms } from '../../dsa/algorithms/Sorting.js';
import { linearSearch, binarySearch } from '../../dsa/algorithms/Searching.js';

function randomArray(n=20) { return Array.from({length:n},()=>Math.floor(Math.random()*99)+1); }

export default function SortingSearchingViz() {
  const [arr, setArr] = useState(randomArray(15));
  const [algo, setAlgo] = useState('bubble');
  const [result, setResult] = useState(null);
  const [searchTarget, setSearchTarget] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [searchType, setSearchType] = useState('linear');

  const runSort = () => {
    const a = sortingAlgorithms[algo];
    const t0 = performance.now();
    const res = a.fn(arr, (x,y)=>x-y);
    const t1 = performance.now();
    setResult({ ...res, name: a.name, timeMs: (t1-t0).toFixed(3), time: a.time, space: a.space });
  };

  const runSearch = () => {
    const target = Number(searchTarget);
    if (!Number.isFinite(target)) return;
    if (searchType === 'linear') setSearchResult(linearSearch(arr, target, (a,b)=>a===b));
    else {
      const sorted = [...arr].sort((a,b)=>a-b);
      setSearchResult({ ...binarySearch(sorted, target, (x)=>x), sorted });
    }
  };

  const maxVal = Math.max(...arr, 1);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Sorting & Searching Visualizer" description="Run custom sorting and searching algorithms on datasets." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Sorting</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Select value={algo} onChange={(e)=>setAlgo(e.target.value)} className="w-44">{Object.entries(sortingAlgorithms).map(([k,v])=><option key={k} value={k}>{v.name}</option>)}</Select>
              <Button size="sm" onClick={runSort}>Run Sort</Button>
              <Button size="sm" variant="secondary" onClick={()=>{setArr(randomArray(15)); setResult(null);}}>Randomize</Button>
            </div>
            <div className="flex items-end gap-1 h-40 rounded bg-slate-50 p-3 border border-slate-100">
              {(result?.array || arr).map((v,i)=><div key={i} className="flex-1 bg-primary-500/80 rounded-t" style={{height:`${(v/maxVal)*100}%`}} title={String(v)} />)}
            </div>
            <div className="text-xs text-slate-500">Array: [{arr.join(', ')}]</div>
            {result && <div className="rounded bg-slate-50 p-3 text-sm space-y-1"><div><span className="font-medium">{result.name}</span></div><div>Time: {result.timeMs} ms | Comparisons: {result.comparisons} | Swaps/Moves: {result.swaps}</div><div>Complexity: {result.time} time, {result.space} space</div><div className="text-xs text-slate-500 break-all">Result: [{result.array.join(', ')}]</div></div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Searching</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Select value={searchType} onChange={(e)=>setSearchType(e.target.value)} className="w-40"><option value="linear">Linear Search</option><option value="binary">Binary Search</option></Select>
              <Input value={searchTarget} onChange={(e)=>setSearchTarget(e.target.value)} placeholder="Target" className="w-28" />
              <Button size="sm" onClick={runSearch}>Search</Button>
            </div>
            <div className="flex flex-wrap gap-1">
              {(searchResult?.sorted || arr).map((v,i)=>{
                const step = searchResult?.steps?.find(s => (s.index===i) || (s.mid===i));
                const isFound = searchResult?.found && ((searchResult.index===i) || (searchResult?.steps?.some(s=>s.mid===i && s.midValue===Number(searchTarget))));
                return <div key={i} className={`px-2 py-1 rounded text-xs border ${isFound?'bg-green-100 border-green-400 text-green-800':step?'bg-amber-100 border-amber-300':'bg-white border-slate-200'}`}>{v}</div>;
              })}
            </div>
            {searchResult && <div className="rounded bg-slate-50 p-3 text-sm space-y-1"><div>{searchResult.found ? `Found at index ${searchResult.index}` : 'Not found'}</div><div>Comparisons: {searchResult.comparisons}</div><div>Complexity: {searchType==='linear'?'O(n) time, O(1) space':'O(log n) time, O(1) space'}</div></div>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card.jsx';
import Table from '../../components/common/Table.jsx';
import { benchmarkSorting, benchmarkSearching } from '../../dsa/benchmarks/Benchmark.js';

export default function Benchmarking() {
  const [sortResults, setSortResults] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [running, setRunning] = useState(false);

  const run = async () => {
    setRunning(true);
    // let UI update
    await new Promise((r) => setTimeout(r, 50));
    const s = benchmarkSorting([100, 1000, 10000]);
    const sr = benchmarkSearching(10000);
    setSortResults(s);
    setSearchResults(sr);
    setRunning(false);
  };

  const chartData = [100, 1000, 10000].map((size) => {
    const row = { size: String(size) };
    sortResults.filter((r) => r.size === size).forEach((r) => { row[r.algorithm] = r.timeMs; });
    return row;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Benchmarking" description="Compare sorting and searching algorithms on datasets of 100, 1,000, and 10,000 items." actions={<Button onClick={run} loading={running}>Run Benchmarks</Button>} />
      <Card>
        <CardHeader><CardTitle>Sorting Performance (ms)</CardTitle></CardHeader>
        <CardContent className="h-80">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="size" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Bubble Sort" fill="#ef4444" />
                <Bar dataKey="Selection Sort" fill="#f59e0b" />
                <Bar dataKey="Insertion Sort" fill="#10b981" />
                <Bar dataKey="Merge Sort" fill="#2563eb" />
                <Bar dataKey="Quick Sort" fill="#7c3aed" />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="flex h-full items-center justify-center text-sm text-slate-400">Run benchmarks to see results.</div>}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Sorting Results</CardTitle></CardHeader>
        <Table columns={[
          { header: 'Algorithm', render: (r) => r.algorithm },
          { header: 'Size', render: (r) => r.size },
          { header: 'Time (ms)', render: (r) => r.timeMs },
          { header: 'Comparisons', render: (r) => r.comparisons },
          { header: 'Swaps/Moves', render: (r) => r.swaps },
          { header: 'Time Complexity', render: (r) => r.timeComplexity },
          { header: 'Space', render: (r) => r.spaceComplexity },
        ]} rows={sortResults} empty="No benchmark results yet." />
      </Card>
      <Card>
        <CardHeader><CardTitle>Searching Comparison (n=10,000)</CardTitle></CardHeader>
        <Table columns={[
          { header: 'Algorithm', render: (r) => r.algorithm },
          { header: 'Found', render: (r) => String(r.found) },
          { header: 'Time (ms)', render: (r) => r.timeMs },
          { header: 'Comparisons', render: (r) => r.comparisons },
          { header: 'Time Complexity', render: (r) => r.timeComplexity },
          { header: 'Space', render: (r) => r.spaceComplexity },
        ]} rows={searchResults} empty="No search benchmark yet." />
      </Card>
    </div>
  );
}

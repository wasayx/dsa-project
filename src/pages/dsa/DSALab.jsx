import { Link } from 'react-router-dom';
import { ListTree, Layers, ArrowLeftRight, GitBranch, Binary, ArrowUpDown, Network, SearchCode, Gauge, FlaskConical } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import { Card, CardContent } from '../../components/common/Card.jsx';

const items = [
  { to: '/dsa/linked-list', title: 'Linked List', desc: 'Singly & Doubly linked lists with insert, delete, search, traverse.', icon: ListTree },
  { to: '/dsa/stack', title: 'Stack', desc: 'LIFO stack used for inventory undo operations.', icon: Layers },
  { to: '/dsa/queue', title: 'Queue', desc: 'FIFO queue for order processing workflow.', icon: ArrowLeftRight },
  { to: '/dsa/bst', title: 'Binary Search Tree', desc: 'Insert, search, delete, and traversals on product index.', icon: GitBranch },
  { to: '/dsa/avl', title: 'AVL Tree', desc: 'Self-balancing tree with LL, RR, LR, RL rotations.', icon: Binary },
  { to: '/dsa/heap', title: 'Heap', desc: 'Min-Heap for low stock priority, Max-Heap for top sellers.', icon: ArrowUpDown },
  { to: '/dsa/graph', title: 'Graph', desc: 'Warehouse network with BFS, DFS, and Dijkstra shortest path.', icon: Network },
  { to: '/dsa/sorting-searching', title: 'Sorting & Searching', desc: 'Compare 5 sorting algorithms and 2 searching algorithms.', icon: SearchCode },
  { to: '/dsa/benchmarking', title: 'Benchmarking', desc: 'Measure execution time and compare complexities on datasets.', icon: Gauge },
];

export default function DSALab() {
  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="DSA Laboratory" description="Interactive visualizers powered by custom JavaScript data structure implementations." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.to} to={item.to} className="block">
              <Card className="h-full transition-shadow hover:shadow-[var(--shadow-card-hover)]">
                <CardContent className="flex gap-4">
                  <div className="rounded-lg bg-primary-50 p-2.5 text-primary-600 h-fit"><Icon className="h-5 w-5" /></div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{item.desc}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

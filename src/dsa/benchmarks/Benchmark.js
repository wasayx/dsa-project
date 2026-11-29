import { linearSearch, binarySearch } from '../algorithms/Searching.js';
import { sortingAlgorithms } from '../algorithms/Sorting.js';

export function generateDataset(size) {
  const arr = [];
  for (let i = 0; i < size; i += 1) {
    arr.push({
      id: i + 1,
      value: Math.floor(Math.random() * size * 10) + 1,
      label: `Item ${i + 1}`,
    });
  }
  return arr;
}

export function benchmarkSorting(sizes = [100, 1000, 10000]) {
  const results = [];
  for (const size of sizes) {
    const base = generateDataset(size);
    const baseValues = base.map((x) => x.value);
    for (const [key, algo] of Object.entries(sortingAlgorithms)) {
      const input = [...baseValues]; // independent copy
      const t0 = performance.now();
      const out = algo.fn(input, (a, b) => a - b);
      const t1 = performance.now();
      results.push({
        algorithm: algo.name,
        key,
        size,
        timeMs: Number((t1 - t0).toFixed(3)),
        comparisons: out.comparisons,
        swaps: out.swaps,
        timeComplexity: algo.time,
        spaceComplexity: algo.space,
      });
    }
  }
  return results;
}

export function benchmarkSearching(size = 10000) {
  const base = generateDataset(size).map((x) => x.value);
  const sorted = [...base].sort((a, b) => a - b);
  const target = sorted[Math.floor(sorted.length / 2)];

  const t0 = performance.now();
  const linear = linearSearch(base, target, (a, b) => a === b);
  const t1 = performance.now();
  const t2 = performance.now();
  const binary = binarySearch(sorted, target, (x) => x);
  const t3 = performance.now();

  return [
    {
      algorithm: 'Linear Search',
      size,
      target,
      found: linear.found,
      timeMs: Number((t1 - t0).toFixed(3)),
      comparisons: linear.comparisons,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
    },
    {
      algorithm: 'Binary Search',
      size,
      target,
      found: binary.found,
      timeMs: Number((t3 - t2).toFixed(3)),
      comparisons: binary.comparisons,
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
    },
  ];
}
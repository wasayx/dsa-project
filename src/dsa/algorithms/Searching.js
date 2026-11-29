/**
 * Custom searching algorithms with metrics for visualization and benchmarking.
 */

export function linearSearch(array, target, compareFn = (a, b) => a === b) {
  let comparisons = 0;
  const steps = [];
  for (let i = 0; i < array.length; i += 1) {
    comparisons += 1;
    steps.push({ index: i, value: array[i], match: compareFn(array[i], target) });
    if (compareFn(array[i], target)) {
      return { found: true, index: i, value: array[i], comparisons, steps };
    }
  }
  return { found: false, index: -1, value: null, comparisons, steps };
}

export function binarySearch(array, target, keyFn = (x) => x) {
  let left = 0;
  let right = array.length - 1;
  let comparisons = 0;
  const steps = [];
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const midVal = keyFn(array[mid]);
    comparisons += 1;
    const step = { left, right, mid, midValue: midVal, target };
    steps.push(step);
    if (midVal === target) {
      return { found: true, index: mid, value: array[mid], comparisons, steps };
    }
    if (midVal < target) left = mid + 1;
    else right = mid - 1;
  }
  return { found: false, index: -1, value: null, comparisons, steps };
}

// Recursive binary search (for DSA demonstration)
export function recursiveBinarySearch(array, target, left = 0, right = array.length - 1, keyFn = (x) => x, metrics = { comparisons: 0, steps: [] }) {
  if (left > right) {
    return { found: false, index: -1, value: null, comparisons: metrics.comparisons, steps: metrics.steps };
  }
  const mid = Math.floor((left + right) / 2);
  const midVal = keyFn(array[mid]);
  metrics.comparisons += 1;
  metrics.steps.push({ left, right, mid, midValue: midVal, target });
  if (midVal === target) {
    return { found: true, index: mid, value: array[mid], comparisons: metrics.comparisons, steps: metrics.steps };
  }
  if (midVal < target) return recursiveBinarySearch(array, target, mid + 1, right, keyFn, metrics);
  return recursiveBinarySearch(array, target, left, mid - 1, keyFn, metrics);
}

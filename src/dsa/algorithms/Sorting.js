/**
 * Custom sorting algorithms with metrics. All operate on copies to avoid mutating caller data.
 */

function cloneArray(arr) {
  return arr.map((x) => (x && typeof x === 'object' ? { ...x } : x));
}

export function bubbleSort(input, compareFn = (a, b) => a - b) {
  const arr = cloneArray(input);
  let comparisons = 0;
  let swaps = 0;
  const n = arr.length;
  for (let i = 0; i < n - 1; i += 1) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j += 1) {
      comparisons += 1;
      if (compareFn(arr[j], arr[j + 1]) > 0) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps += 1;
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return { array: arr, comparisons, swaps };
}

export function selectionSort(input, compareFn = (a, b) => a - b) {
  const arr = cloneArray(input);
  let comparisons = 0;
  let swaps = 0;
  const n = arr.length;
  for (let i = 0; i < n - 1; i += 1) {
    let minIdx = i;
    for (let j = i + 1; j < n; j += 1) {
      comparisons += 1;
      if (compareFn(arr[j], arr[minIdx]) < 0) minIdx = j;
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      swaps += 1;
    }
  }
  return { array: arr, comparisons, swaps };
}

export function insertionSort(input, compareFn = (a, b) => a - b) {
  const arr = cloneArray(input);
  let comparisons = 0;
  let swaps = 0; // count shifts/moves as swaps for reporting consistency
  for (let i = 1; i < arr.length; i += 1) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0) {
      comparisons += 1;
      if (compareFn(arr[j], key) > 0) {
        arr[j + 1] = arr[j];
        swaps += 1;
        j -= 1;
      } else {
        break;
      }
    }
    arr[j + 1] = key;
  }
  return { array: arr, comparisons, swaps };
}

export function mergeSort(input, compareFn = (a, b) => a - b) {
  const arr = cloneArray(input);
  const metrics = { comparisons: 0, swaps: 0 };
  const sorted = mergeSortRecursive(arr, compareFn, metrics);
  return { array: sorted, comparisons: metrics.comparisons, swaps: metrics.swaps };
}

function mergeSortRecursive(arr, compareFn, metrics) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSortRecursive(arr.slice(0, mid), compareFn, metrics);
  const right = mergeSortRecursive(arr.slice(mid), compareFn, metrics);
  return merge(left, right, compareFn, metrics);
}

function merge(left, right, compareFn, metrics) {
  const result = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    metrics.comparisons += 1;
    if (compareFn(left[i], right[j]) <= 0) {
      result.push(left[i]);
      i += 1;
    } else {
      result.push(right[j]);
      j += 1;
      metrics.swaps += 1;
    }
  }
  while (i < left.length) { result.push(left[i]); i += 1; }
  while (j < right.length) { result.push(right[j]); j += 1; }
  return result;
}

export function quickSort(input, compareFn = (a, b) => a - b) {
  const arr = cloneArray(input);
  const metrics = { comparisons: 0, swaps: 0 };
  quickSortRecursive(arr, 0, arr.length - 1, compareFn, metrics);
  return { array: arr, comparisons: metrics.comparisons, swaps: metrics.swaps };
}

function quickSortRecursive(arr, low, high, compareFn, metrics) {
  if (low < high) {
    const pivotIndex = partition(arr, low, high, compareFn, metrics);
    quickSortRecursive(arr, low, pivotIndex - 1, compareFn, metrics);
    quickSortRecursive(arr, pivotIndex + 1, high, compareFn, metrics);
  }
}

function partition(arr, low, high, compareFn, metrics) {
  const pivot = arr[high];
  let i = low - 1;
  for (let j = low; j < high; j += 1) {
    metrics.comparisons += 1;
    if (compareFn(arr[j], pivot) <= 0) {
      i += 1;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      if (i !== j) metrics.swaps += 1;
    }
  }
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  if (i + 1 !== high) metrics.swaps += 1;
  return i + 1;
}

export const sortingAlgorithms = {
  bubble: { name: 'Bubble Sort', fn: bubbleSort, time: 'O(n²)', space: 'O(1)' },
  selection: { name: 'Selection Sort', fn: selectionSort, time: 'O(n²)', space: 'O(1)' },
  insertion: { name: 'Insertion Sort', fn: insertionSort, time: 'O(n²)', space: 'O(1)' },
  merge: { name: 'Merge Sort', fn: mergeSort, time: 'O(n log n)', space: 'O(n)' },
  quick: { name: 'Quick Sort', fn: quickSort, time: 'O(n log n) avg', space: 'O(log n)' },
};

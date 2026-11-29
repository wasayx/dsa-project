/**
 * Max-Heap - identifies highest-selling / highest-priority products.
 */
export class MaxHeap {
  constructor(compareFn = null) {
    this.heap = [];
    this.compareFn = compareFn || ((a, b) => b.priority - a.priority); // returns <0 when a should be above b
  }

  size() {
    return this.heap.length;
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  peek() {
    return this.heap[0] ?? null;
  }

  insert(value) {
    this.heap.push(value);
    this.heapifyUp(this.heap.length - 1);
    return value;
  }

  extractMax() {
    if (this.isEmpty()) return null;
    const max = this.heap[0];
    const last = this.heap.pop();
    if (!this.isEmpty()) {
      this.heap[0] = last;
      this.heapifyDown(0);
    }
    return max;
  }

  heapifyUp(index) {
    let i = index;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      // compareFn(a,b) < 0 means a has higher priority than b (should be above)
      if (this.compareFn(this.heap[i], this.heap[parent]) >= 0) break;
      [this.heap[i], this.heap[parent]] = [this.heap[parent], this.heap[i]];
      i = parent;
    }
  }

  heapifyDown(index) {
    let i = index;
    const n = this.heap.length;
    while (true) {
      let best = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < n && this.compareFn(this.heap[left], this.heap[best]) < 0) best = left;
      if (right < n && this.compareFn(this.heap[right], this.heap[best]) < 0) best = right;
      if (best === i) break;
      [this.heap[i], this.heap[best]] = [this.heap[best], this.heap[i]];
      i = best;
    }
  }

  buildHeap(array = []) {
    this.heap = [...array];
    for (let i = Math.floor(this.heap.length / 2) - 1; i >= 0; i -= 1) {
      this.heapifyDown(i);
    }
    return this;
  }

  toArray() {
    return [...this.heap];
  }

  clear() {
    this.heap = [];
  }
}

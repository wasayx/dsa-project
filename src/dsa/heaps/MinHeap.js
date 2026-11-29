/**
 * Min-Heap - prioritizes low-stock products.
 */
export class MinHeap {
  constructor(compareFn = null) {
    this.heap = [];
    this.compareFn = compareFn || ((a, b) => a.priority - b.priority);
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

  extractMin() {
    if (this.isEmpty()) return null;
    const min = this.heap[0];
    const last = this.heap.pop();
    if (!this.isEmpty()) {
      this.heap[0] = last;
      this.heapifyDown(0);
    }
    return min;
  }

  heapifyUp(index) {
    let i = index;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.compareFn(this.heap[i], this.heap[parent]) >= 0) break;
      [this.heap[i], this.heap[parent]] = [this.heap[parent], this.heap[i]];
      i = parent;
    }
  }

  heapifyDown(index) {
    let i = index;
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < n && this.compareFn(this.heap[left], this.heap[smallest]) < 0) smallest = left;
      if (right < n && this.compareFn(this.heap[right], this.heap[smallest]) < 0) smallest = right;
      if (smallest === i) break;
      [this.heap[i], this.heap[smallest]] = [this.heap[smallest], this.heap[i]];
      i = smallest;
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

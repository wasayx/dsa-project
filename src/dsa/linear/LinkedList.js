/**
 * Singly Linked List - custom implementation for product catalog management.
 * Used in StockSphere to maintain an in-memory product catalog.
 */
export class SinglyLinkedListNode {
  constructor(data) {
    this.data = data;
    this.next = null;
  }
}

export class SinglyLinkedList {
  constructor() {
    this.head = null;
    this.length = 0;
  }

  append(data) {
    const node = new SinglyLinkedListNode(data);
    if (!this.head) {
      this.head = node;
      this.length += 1;
      return node;
    }
    let current = this.head;
    while (current.next) current = current.next;
    current.next = node;
    this.length += 1;
    return node;
  }

  prepend(data) {
    const node = new SinglyLinkedListNode(data);
    node.next = this.head;
    this.head = node;
    this.length += 1;
    return node;
  }

  insertAt(index, data) {
    if (index < 0 || index > this.length) throw new Error('Index out of bounds');
    if (index === 0) return this.prepend(data);
    if (index === this.length) return this.append(data);
    const node = new SinglyLinkedListNode(data);
    let prev = this.head;
    for (let i = 0; i < index - 1; i += 1) prev = prev.next;
    node.next = prev.next;
    prev.next = node;
    this.length += 1;
    return node;
  }

  delete(predicateOrIndex) {
    if (!this.head) return null;
    let removed = null;

    if (typeof predicateOrIndex === 'number') {
      const index = predicateOrIndex;
      if (index < 0 || index >= this.length) return null;
      if (index === 0) {
        removed = this.head.data;
        this.head = this.head.next;
        this.length -= 1;
        return removed;
      }
      let prev = this.head;
      for (let i = 0; i < index - 1; i += 1) prev = prev.next;
      removed = prev.next?.data ?? null;
      prev.next = prev.next?.next ?? null;
      this.length -= 1;
      return removed;
    }

    const predicate = predicateOrIndex;
    if (predicate(this.head.data)) {
      removed = this.head.data;
      this.head = this.head.next;
      this.length -= 1;
      return removed;
    }
    let prev = this.head;
    let current = this.head.next;
    while (current) {
      if (predicate(current.data)) {
        removed = current.data;
        prev.next = current.next;
        this.length -= 1;
        return removed;
      }
      prev = current;
      current = current.next;
    }
    return null;
  }

  search(predicate) {
    let current = this.head;
    let index = 0;
    while (current) {
      if (predicate(current.data, index)) return { data: current.data, index, node: current };
      current = current.next;
      index += 1;
    }
    return null;
  }

  traverse(callback) {
    let current = this.head;
    let index = 0;
    while (current) {
      if (callback) callback(current.data, index);
      current = current.next;
      index += 1;
    }
  }

  display() {
    return this.toArray();
  }

  toArray() {
    const result = [];
    this.traverse((data) => result.push(data));
    return result;
  }

  size() {
    return this.length;
  }

  clear() {
    this.head = null;
    this.length = 0;
  }

  fromArray(items = []) {
    this.clear();
    items.forEach((item) => this.append(item));
    return this;
  }

  update(predicate, updater) {
    let current = this.head;
    while (current) {
      if (predicate(current.data)) {
        current.data = typeof updater === 'function' ? updater(current.data) : updater;
        return current.data;
      }
      current = current.next;
    }
    return null;
  }
}

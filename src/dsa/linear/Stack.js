/**
 * Stack - custom LIFO implementation for inventory undo operations.
 */
export class Stack {
  constructor() {
    this.items = [];
  }

  push(item) {
    this.items.push(item);
    return item;
  }

  pop() {
    if (this.isEmpty()) return null;
    return this.items.pop();
  }

  peek() {
    if (this.isEmpty()) return null;
    return this.items[this.items.length - 1];
  }

  isEmpty() {
    return this.items.length === 0;
  }

  size() {
    return this.items.length;
  }

  clear() {
    this.items = [];
  }

  toArray() {
    return [...this.items];
  }
}

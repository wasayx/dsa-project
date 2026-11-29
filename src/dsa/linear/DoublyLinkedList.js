/**
 * Doubly Linked List - custom implementation for transaction history navigation.
 */
export class DoublyLinkedListNode {
  constructor(data) {
    this.data = data;
    this.prev = null;
    this.next = null;
  }
}

export class DoublyLinkedList {
  constructor() {
    this.head = null;
    this.tail = null;
    this.length = 0;
  }

  insertAtBeginning(data) {
    const node = new DoublyLinkedListNode(data);
    if (!this.head) {
      this.head = node;
      this.tail = node;
    } else {
      node.next = this.head;
      this.head.prev = node;
      this.head = node;
    }
    this.length += 1;
    return node;
  }

  insertAtEnd(data) {
    const node = new DoublyLinkedListNode(data);
    if (!this.tail) {
      this.head = node;
      this.tail = node;
    } else {
      node.prev = this.tail;
      this.tail.next = node;
      this.tail = node;
    }
    this.length += 1;
    return node;
  }

  delete(predicate) {
    let current = this.head;
    while (current) {
      if (predicate(current.data)) {
        if (current.prev) current.prev.next = current.next;
        else this.head = current.next;
        if (current.next) current.next.prev = current.prev;
        else this.tail = current.prev;
        this.length -= 1;
        return current.data;
      }
      current = current.next;
    }
    return null;
  }

  traverseForward(callback) {
    const result = [];
    let current = this.head;
    let index = 0;
    while (current) {
      if (callback) callback(current.data, index);
      result.push(current.data);
      current = current.next;
      index += 1;
    }
    return result;
  }

  traverseBackward(callback) {
    const result = [];
    let current = this.tail;
    let index = this.length - 1;
    while (current) {
      if (callback) callback(current.data, index);
      result.push(current.data);
      current = current.prev;
      index -= 1;
    }
    return result;
  }

  toArray() {
    return this.traverseForward();
  }

  size() {
    return this.length;
  }

  clear() {
    this.head = null;
    this.tail = null;
    this.length = 0;
  }

  fromArray(items = []) {
    this.clear();
    items.forEach((item) => this.insertAtEnd(item));
    return this;
  }
}

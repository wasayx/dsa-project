/**
 * Binary Search Tree - product indexing and searching.
 */
export class BSTNode {
  constructor(key, value = null) {
    this.key = key;
    this.value = value;
    this.left = null;
    this.right = null;
  }
}

export class BinarySearchTree {
  constructor(compareFn = null) {
    this.root = null;
    this.compareFn = compareFn || ((a, b) => {
      if (a === b) return 0;
      return a < b ? -1 : 1;
    });
  }

  insert(key, value = null) {
    const node = new BSTNode(key, value);
    if (!this.root) {
      this.root = node;
      return node;
    }
    let current = this.root;
    while (current) {
      const cmp = this.compareFn(key, current.key);
      if (cmp === 0) {
        current.value = value;
        current.key = key;
        return current;
      }
      if (cmp < 0) {
        if (!current.left) {
          current.left = node;
          return node;
        }
        current = current.left;
      } else {
        if (!current.right) {
          current.right = node;
          return node;
        }
        current = current.right;
      }
    }
    return node;
  }

  search(key) {
    let current = this.root;
    while (current) {
      const cmp = this.compareFn(key, current.key);
      if (cmp === 0) return current;
      current = cmp < 0 ? current.left : current.right;
    }
    return null;
  }

  delete(key) {
    this.root = this._deleteNode(this.root, key);
    return this.root;
  }

  _deleteNode(node, key) {
    if (!node) return null;
    const cmp = this.compareFn(key, node.key);
    if (cmp < 0) {
      node.left = this._deleteNode(node.left, key);
      return node;
    }
    if (cmp > 0) {
      node.right = this._deleteNode(node.right, key);
      return node;
    }
    // Node found
    if (!node.left && !node.right) return null;
    if (!node.left) return node.right;
    if (!node.right) return node.left;
    const successor = this._minNode(node.right);
    node.key = successor.key;
    node.value = successor.value;
    node.right = this._deleteNode(node.right, successor.key);
    return node;
  }

  _minNode(node) {
    let current = node;
    while (current.left) current = current.left;
    return current;
  }

  inorder(node = this.root, result = [], callback = null) {
    if (!node) return result;
    this.inorder(node.left, result, callback);
    if (callback) callback(node);
    result.push({ key: node.key, value: node.value });
    this.inorder(node.right, result, callback);
    return result;
  }

  preorder(node = this.root, result = [], callback = null) {
    if (!node) return result;
    if (callback) callback(node);
    result.push({ key: node.key, value: node.value });
    this.preorder(node.left, result, callback);
    this.preorder(node.right, result, callback);
    return result;
  }

  postorder(node = this.root, result = [], callback = null) {
    if (!node) return result;
    this.postorder(node.left, result, callback);
    this.postorder(node.right, result, callback);
    if (callback) callback(node);
    result.push({ key: node.key, value: node.value });
    return result;
  }

  clear() {
    this.root = null;
  }

  fromArray(items = [], keyFn = (x) => x.id, valueFn = (x) => x) {
    this.clear();
    items.forEach((item) => this.insert(keyFn(item), valueFn(item)));
    return this;
  }
}

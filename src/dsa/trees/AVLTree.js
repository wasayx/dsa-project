/**
 * AVL Tree - self-balancing product index.
 * Supports LL, RR, LR, RL rotations and tracks rotation events for visualization.
 */
export class AVLNode {
  constructor(key, value = null) {
    this.key = key;
    this.value = value;
    this.left = null;
    this.right = null;
    this.height = 1;
  }
}

export class AVLTree {
  constructor(compareFn = null) {
    this.root = null;
    this.compareFn = compareFn || ((a, b) => {
      if (a === b) return 0;
      return a < b ? -1 : 1;
    });
    this.rotationLog = [];
  }

  getHeight(node) {
    return node ? node.height : 0;
  }

  getBalance(node) {
    if (!node) return 0;
    return this.getHeight(node.left) - this.getHeight(node.right);
  }

  _updateHeight(node) {
    node.height = 1 + Math.max(this.getHeight(node.left), this.getHeight(node.right));
  }

  rotateRight(y) {
    const x = y.left;
    const T2 = x.right;
    x.right = y;
    y.left = T2;
    this._updateHeight(y);
    this._updateHeight(x);
    this.rotationLog.push({ type: 'RR', at: y.key, description: 'Right rotation (LL case fix)' });
    return x;
  }

  rotateLeft(x) {
    const y = x.right;
    const T2 = y.left;
    y.left = x;
    x.right = T2;
    this._updateHeight(x);
    this._updateHeight(y);
    this.rotationLog.push({ type: 'LL', at: x.key, description: 'Left rotation (RR case fix)' });
    return y;
  }

  insert(key, value = null) {
    this.rotationLog = [];
    this.root = this._insertNode(this.root, key, value);
    return this.root;
  }

  _insertNode(node, key, value) {
    if (!node) return new AVLNode(key, value);
    const cmp = this.compareFn(key, node.key);
    if (cmp < 0) node.left = this._insertNode(node.left, key, value);
    else if (cmp > 0) node.right = this._insertNode(node.right, key, value);
    else {
      node.value = value;
      node.key = key;
      return node;
    }

    this._updateHeight(node);
    const balance = this.getBalance(node);

    // LL case
    if (balance > 1 && this.compareFn(key, node.left.key) < 0) {
      return this.rotateRight(node);
    }
    // RR case
    if (balance < -1 && this.compareFn(key, node.right.key) > 0) {
      return this.rotateLeft(node);
    }
    // LR case
    if (balance > 1 && this.compareFn(key, node.left.key) > 0) {
      this.rotationLog.push({ type: 'LR-step1', at: node.left.key, description: 'Left rotate left child' });
      node.left = this.rotateLeft(node.left);
      this.rotationLog[this.rotationLog.length - 1].type = 'LR';
      this.rotationLog[this.rotationLog.length - 1].description = 'LR rotation: left rotate child, then right rotate node';
      return this.rotateRight(node);
    }
    // RL case
    if (balance < -1 && this.compareFn(key, node.right.key) < 0) {
      this.rotationLog.push({ type: 'RL-step1', at: node.right.key, description: 'Right rotate right child' });
      node.right = this.rotateRight(node.right);
      this.rotationLog[this.rotationLog.length - 1].type = 'RL';
      this.rotationLog[this.rotationLog.length - 1].description = 'RL rotation: right rotate child, then left rotate node';
      return this.rotateLeft(node);
    }

    return node;
  }

  _minNode(node) {
    let current = node;
    while (current.left) current = current.left;
    return current;
  }

  delete(key) {
    this.rotationLog = [];
    this.root = this._deleteNode(this.root, key);
    return this.root;
  }

  _deleteNode(node, key) {
    if (!node) return null;
    const cmp = this.compareFn(key, node.key);
    if (cmp < 0) node.left = this._deleteNode(node.left, key);
    else if (cmp > 0) node.right = this._deleteNode(node.right, key);
    else {
      if (!node.left || !node.right) {
        node = node.left || node.right;
      } else {
        const successor = this._minNode(node.right);
        node.key = successor.key;
        node.value = successor.value;
        node.right = this._deleteNode(node.right, successor.key);
      }
    }

    if (!node) return null;
    this._updateHeight(node);
    const balance = this.getBalance(node);

    // LL
    if (balance > 1 && this.getBalance(node.left) >= 0) return this.rotateRight(node);
    // LR
    if (balance > 1 && this.getBalance(node.left) < 0) {
      node.left = this.rotateLeft(node.left);
      this.rotationLog.push({ type: 'LR', at: node.key, description: 'LR rotation during delete rebalance' });
      return this.rotateRight(node);
    }
    // RR
    if (balance < -1 && this.getBalance(node.right) <= 0) return this.rotateLeft(node);
    // RL
    if (balance < -1 && this.getBalance(node.right) > 0) {
      node.right = this.rotateRight(node.right);
      this.rotationLog.push({ type: 'RL', at: node.key, description: 'RL rotation during delete rebalance' });
      return this.rotateLeft(node);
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

  inorder(node = this.root, result = [], callback = null) {
    if (!node) return result;
    this.inorder(node.left, result, callback);
    if (callback) callback(node);
    result.push({ key: node.key, value: node.value, height: node.height, balance: this.getBalance(node) });
    this.inorder(node.right, result, callback);
    return result;
  }

  clear() {
    this.root = null;
    this.rotationLog = [];
  }

  fromArray(items = [], keyFn = (x) => x.id, valueFn = (x) => x) {
    this.clear();
    items.forEach((item) => this.insert(keyFn(item), valueFn(item)));
    return this;
  }
}

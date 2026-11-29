/**
 * Graph - adjacency list implementation for warehouse connectivity.
 */
export class Graph {
  constructor() {
    this.adjacencyList = new Map(); // vertexId -> [{node, weight}]
    this.vertices = new Map(); // vertexId -> metadata
  }

  addVertex(id, data = {}) {
    if (!this.adjacencyList.has(id)) {
      this.adjacencyList.set(id, []);
    }
    this.vertices.set(id, { id, ...data });
    return this.vertices.get(id);
  }

  addEdge(from, to, weight = 1) {
    if (!this.adjacencyList.has(from)) this.addVertex(from);
    if (!this.adjacencyList.has(to)) this.addVertex(to);
    // avoid duplicate edge; update weight if exists
    const fromNeighbors = this.adjacencyList.get(from);
    const existing = fromNeighbors.find((n) => n.node === to);
    if (existing) existing.weight = weight;
    else fromNeighbors.push({ node: to, weight: Number(weight) });

    const toNeighbors = this.adjacencyList.get(to);
    const existingBack = toNeighbors.find((n) => n.node === from);
    if (existingBack) existingBack.weight = weight;
    else toNeighbors.push({ node: from, weight: Number(weight) });
  }

  removeVertex(id) {
    if (!this.adjacencyList.has(id)) return false;
    this.adjacencyList.delete(id);
    this.vertices.delete(id);
    for (const [key, neighbors] of this.adjacencyList.entries()) {
      this.adjacencyList.set(key, neighbors.filter((n) => n.node !== id));
    }
    return true;
  }

  removeEdge(from, to) {
    if (this.adjacencyList.has(from)) {
      this.adjacencyList.set(from, this.adjacencyList.get(from).filter((n) => n.node !== to));
    }
    if (this.adjacencyList.has(to)) {
      this.adjacencyList.set(to, this.adjacencyList.get(to).filter((n) => n.node !== from));
    }
  }

  getNeighbors(id) {
    return this.adjacencyList.get(id) ? [...this.adjacencyList.get(id)] : [];
  }

  getVertices() {
    return Array.from(this.vertices.values());
  }

  getEdges() {
    const edges = [];
    const seen = new Set();
    for (const [from, neighbors] of this.adjacencyList.entries()) {
      for (const { node: to, weight } of neighbors) {
        const key = [from, to].sort().join('__');
        if (seen.has(key)) continue;
        seen.add(key);
        edges.push({ from, to, weight });
      }
    }
    return edges;
  }

  BFS(startId) {
    if (!this.adjacencyList.has(startId)) return [];
    const visited = new Set();
    const queue = [startId];
    const order = [];
    visited.add(startId);
    while (queue.length) {
      const current = queue.shift();
      order.push(current);
      const neighbors = this.getNeighbors(current);
      for (const { node } of neighbors) {
        if (!visited.has(node)) {
          visited.add(node);
          queue.push(node);
        }
      }
    }
    return order;
  }

  DFS(startId) {
    if (!this.adjacencyList.has(startId)) return [];
    const visited = new Set();
    const order = [];
    const visit = (node) => {
      visited.add(node);
      order.push(node);
      for (const { node: neighbor } of this.getNeighbors(node)) {
        if (!visited.has(neighbor)) visit(neighbor);
      }
    };
    visit(startId);
    return order;
  }

  clear() {
    this.adjacencyList.clear();
    this.vertices.clear();
  }
}

/**
 * Dijkstra's shortest path algorithm with path reconstruction.
 * Works with the custom Graph adjacency list.
 */
export function dijkstra(graph, startId, endId) {
  const vertices = graph.getVertices().map((v) => v.id);
  if (!vertices.includes(startId) || !vertices.includes(endId)) {
    return { distance: Infinity, path: [], distances: {}, previous: {} };
  }

  const distances = {};
  const previous = {};
  const visited = new Set();
  const unvisited = new Set(vertices);

  for (const v of vertices) {
    distances[v] = Infinity;
    previous[v] = null;
  }
  distances[startId] = 0;

  while (unvisited.size > 0) {
    // pick unvisited node with smallest distance
    let current = null;
    let smallest = Infinity;
    for (const node of unvisited) {
      if (distances[node] < smallest) {
        smallest = distances[node];
        current = node;
      }
    }

    if (current === null || distances[current] === Infinity) break;
    if (current === endId) break;

    unvisited.delete(current);
    visited.add(current);

    const neighbors = graph.getNeighbors(current);
    for (const { node: neighbor, weight } of neighbors) {
      if (visited.has(neighbor)) continue;
      const alt = distances[current] + Number(weight);
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt;
        previous[neighbor] = current;
      }
    }
  }

  // reconstruct path
  const path = [];
  let cur = endId;
  if (distances[endId] !== Infinity) {
    while (cur !== null && cur !== undefined) {
      path.unshift(cur);
      cur = previous[cur];
    }
  }

  return {
    distance: distances[endId],
    path: distances[endId] === Infinity ? [] : path,
    distances,
    previous,
  };
}

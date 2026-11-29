/**
 * Recursive algorithm demonstrations for academic/viva requirements.
 */

export function recursiveFactorial(n) {
  if (n < 0) throw new Error('Factorial not defined for negative numbers');
  if (n === 0 || n === 1) return 1;
  return n * recursiveFactorial(n - 1);
}

export function factorialSteps(n) {
  const steps = [];
  const compute = (k) => {
    if (k === 0 || k === 1) {
      steps.push({ n: k, result: 1, action: 'base case' });
      return 1;
    }
    steps.push({ n: k, action: `calling factorial(${k - 1})` });
    const res = k * compute(k - 1);
    steps.push({ n: k, result: res, action: `return ${k} * factorial(${k - 1}) = ${res}` });
    return res;
  };
  const result = compute(n);
  return { n, result, steps };
}

// Recursive tree traversals are implemented in BST/AVL classes.
// Recursive DFS utility for graphs (also in Graph class as method).
export function recursiveDFS(graph, startId) {
  const visited = new Set();
  const order = [];
  function visit(node) {
    visited.add(node);
    order.push(node);
    for (const { node: neighbor } of graph.getNeighbors(node)) {
      if (!visited.has(neighbor)) visit(neighbor);
    }
  }
  if (graph.adjacencyList.has(startId)) visit(startId);
  return order;
}

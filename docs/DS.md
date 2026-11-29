# StockSphere - Data Structures & Concepts (DS.md)

This document explains the custom data structures and algorithms implemented in StockSphere, where they are used, and how they work.

## 1. Design Principles
- All assessed structures/algorithms are **manually implemented** in JavaScript under `src/dsa/`.
- No built-in JS collections replace the assessed data structure behavior.
- Structures are integrated into real app workflows and also demonstrated in the DSA Laboratory.
- Firestore is the persistent source of truth; DSA structures are in-memory indexes/operational structures synchronized after data load/mutations.

## 2. Linear Data Structures

### 2.1 Singly Linked List (`src/dsa/linear/LinkedList.js`)
**Purpose:** Product catalog in-memory structure.

**Methods:** `append`, `prepend`, `insertAt`, `delete`, `search`, `traverse`, `display`, `size`.

**How used:**
- `DataContext` creates `productList = new SinglyLinkedList()`.
- On load, products are loaded into the list.
- On product create/update/delete, list is updated.

**Complexity:** prepend O(1), append/insertAt/search/delete O(n), traverse O(n), space O(n).

### 2.2 Doubly Linked List (`src/dsa/linear/DoublyLinkedList.js`)
**Purpose:** Transaction history navigation.

**Methods:** `insertAtBeginning`, `insertAtEnd`, `delete`, `traverseForward`, `traverseBackward`.

**How used:**
- `DataContext` maintains `transactionList`.
- Stock Movements page uses forward/backward traversal.

**Complexity:** insert at ends O(1), delete/search O(n), traverse O(n), space O(n).

### 2.3 Stack (`src/dsa/linear/Stack.js`)
**Purpose:** Undo inventory changes (LIFO).

**Methods:** `push`, `pop`, `peek`, `isEmpty`, `size`.

**How used:**
- Every inventory adjustment pushes an undo action.
- `undoLastInventoryChange` pops last action and restores previous quantity in Firestore via transaction.
- Visualized in Stack DSA page and used in Inventory page.

**Complexity:** push/pop/peek O(1), space O(n).

### 2.4 Queue (`src/dsa/linear/Queue.js`)
**Purpose:** FIFO order processing.

**Methods:** `enqueue`, `dequeue`, `front`, `isEmpty`, `size`.

**How used:**
- Pending/Processing orders are enqueued in creation-time order.
- New orders enqueue; processing flow demonstrates dequeue/front.
- Visualized in Queue DSA page.

**Complexity:** enqueue/dequeue/front O(1) amortized, space O(n).

## 3. Hierarchical Structures

### 3.1 Binary Search Tree (`src/dsa/trees/BST.js`)
**Purpose:** Product indexing/search by name.

**Methods:** `insert`, `search`, `delete`, `inorder`, `preorder`, `postorder`.

**How used:**
- Product records inserted/updated/deleted in BST.
- Visualizer supports insert/search/delete/traversals.

**Complexity:** Avg O(log n), worst O(n) for insert/search/delete; space O(n).

### 3.2 AVL Tree (`src/dsa/trees/AVLTree.js`)
**Purpose:** Balanced product index by SKU/ID.

**Methods:** `insert`, `delete`, `search`, `getHeight`, `getBalance`, `rotateLeft`, `rotateRight`, `inorder`.

**Rotations handled:** LL, RR, LR, RL (insert and delete rebalancing).

**How used:**
- Maintains balanced index for products.
- Visualizer shows heights, balance factors, and rotation logs.

**Complexity:** O(log n) insert/search/delete, space O(n).

### 3.3 Min-Heap & Max-Heap (`src/dsa/heaps/MinHeap.js`, `MaxHeap.js`)
**Purpose:** Priority-based inventory insights.

**Methods:** `insert`, `extractMin`/`extractMax`, `peek`, `heapifyUp`, `heapifyDown`, `buildHeap`.

**How used:**
- **Min-Heap:** Low-stock prioritization (most urgent first).
- **Max-Heap:** Highest inventory value/sales priority views.
- Updated when product/order data changes.

**Complexity:** insert/extract/heapify O(log n), buildHeap O(n), space O(n).

## 4. Graphs

### 4.1 Graph (`src/dsa/graphs/Graph.js`)
**Purpose:** Warehouse connectivity network.

**Methods:** `addVertex`, `addEdge`, `removeVertex`, `removeEdge`, `getNeighbors`, `BFS`, `DFS`.

**How used:**
- Warehouses are vertices; connections are weighted edges (distance/cost).
- Warehouse Network page and Graph visualizer allow adding connections and traversals.

**Complexity:** BFS/DFS O(V+E), space O(V).

### 4.2 Dijkstra (`src/dsa/graphs/Dijkstra.js`)
**Purpose:** Shortest route between warehouses.

**Features:** distance map, previous map, path reconstruction.

**How used:**
- User selects source/destination warehouse.
- Displays shortest path and total distance.

**Complexity:** O(V²) with array-based minimum selection, space O(V).

## 5. Searching & Sorting

### Searching (`src/dsa/algorithms/Searching.js`)
- **Linear Search:** scans sequentially; O(n) time, O(1) space.
- **Binary Search:** sorted array, halves search space; O(log n) time, O(1) space.
- **Recursive Binary Search:** same logic recursively for demonstration.

### Sorting (`src/dsa/algorithms/Sorting.js`)
- **Bubble Sort:** O(n²), O(1)
- **Selection Sort:** O(n²), O(1)
- **Insertion Sort:** O(n²), O(1)
- **Merge Sort:** O(n log n), O(n)
- **Quick Sort:** Avg O(n log n), worst O(n²), O(log n) avg space

All sorting functions operate on copies and return metrics (comparisons/swaps/moves).

## 6. Recursion (`src/dsa/algorithms/Recursion.js`)
- Recursive factorial and step trace.
- Recursive binary search included in Searching module.
- Recursive DFS/tree traversals in Graph/BST/AVL.

## 7. Benchmarking (`src/dsa/benchmarks/Benchmark.js`)
- Generates datasets (100, 1000, 10000).
- Runs sorting algorithms on independent copies.
- Measures time with `performance.now()`.
- Compares linear vs binary search.
- Displays results in Benchmarking page with charts/tables.

## 8. DSA-to-Feature Mapping

| DSA | App Feature |
|---|---|
| Singly Linked List | Product catalog index |
| Doubly Linked List | Stock movement history navigation |
| Stack | Inventory undo |
| Queue | Order processing FIFO |
| BST | Product name indexing/search |
| AVL | Balanced SKU/product index |
| Min-Heap | Low-stock priority |
| Max-Heap | Top value/sales priority |
| Graph/BFS/DFS | Warehouse connectivity/traversal |
| Dijkstra | Shortest warehouse route |
| Sorting/Searching | Reports, DSA lab, benchmarks |
| Recursion | Factorial/search/traversal demos |
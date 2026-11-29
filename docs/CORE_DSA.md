# StockSphere - Core DSA Detailed Explanation

This document explains **every core Data Structure and Algorithm implemented in StockSphere**, including:
- **What it is**
- **Why it is used**
- **Where it is implemented (exact file)**
- **Where it is integrated/used in the app (exact files)**
- **How it works in this project**
- **Time/space complexity**

---

## 1. Singly Linked List

### What it is
A linear data structure where each node stores data and a reference to the next node. Traversal is one-directional.

### Why it is used
StockSphere needs an in-memory product catalog structure that demonstrates dynamic node-based storage and supports insertion, deletion, search, and traversal. It fits the academic requirement for a custom linked list and is used as a live product index.

### Implementation file
- `src/dsa/linear/LinkedList.js`

### Key methods
- `append(data)` - add product/node at end
- `prepend(data)` - add at beginning
- `insertAt(index, data)` - insert at position
- `delete(predicateOrIndex)` - remove by index or predicate
- `search(predicate)` - find node/data
- `traverse(callback)` - visit all nodes
- `display()/toArray()` - return list contents
- `size()` - node count

### Where used in app
- `src/context/DataContext.jsx`
  - `dsa.productList = new SinglyLinkedList()`
  - rebuilt on data load: `productList.fromArray(nextData.products)`
  - updated on product CRUD (append/update/delete)
- `src/pages/products/Products.jsx`
  - on create: `dsa.productList.append(rec)`
  - on update: `dsa.productList.update(...)`
  - on delete: `dsa.productList.delete(...)`
- `src/pages/dsa/LinkedListViz.jsx`
  - interactive visualization using actual `SinglyLinkedList`

### How it works here
When products are loaded from Firestore, they are inserted into the singly linked list. When a product is added/edited/deleted, the linked list is updated so the in-memory structure stays synchronized with app data.

### Complexity
- Append: O(n)
- Prepend: O(1)
- InsertAt/Search/Delete: O(n)
- Traverse/Display: O(n)
- Space: O(n)

---

## 2. Doubly Linked List

### What it is
A linear data structure where each node has `prev` and `next` pointers, allowing forward and backward traversal.

### Why it is used
Inventory transactions benefit from bidirectional navigation (newest/oldest, forward/backward). This matches the requirement for transaction history navigation.

### Implementation file
- `src/dsa/linear/DoublyLinkedList.js`

### Key methods
- `insertAtBeginning(data)`
- `insertAtEnd(data)`
- `delete(predicate)`
- `traverseForward(callback)`
- `traverseBackward(callback)`

### Where used in app
- `src/context/DataContext.jsx`
  - `dsa.transactionList = new DoublyLinkedList()`
  - rebuilt from sorted transactions on load/data change
- `src/pages/inventory/StockMovements.jsx`
  - uses `dsa.transactionList.traverseForward()` and `traverseBackward()` for navigation
- `src/pages/dsa/LinkedListViz.jsx`
  - interactive DLL visualization

### How it works here
Transactions loaded from Firestore are inserted into the doubly linked list in chronological order. The Stock Movements page lets users view forward/backward traversals, demonstrating bidirectional movement.

### Complexity
- Insert at beginning/end: O(1)
- Delete/search by predicate: O(n)
- Forward/backward traversal: O(n)
- Space: O(n)

---

## 3. Stack

### What it is
A LIFO (Last-In, First-Out) data structure.

### Why it is used
Inventory adjustments need undo capability. The most recent adjustment should be reversed first, which is exactly LIFO behavior. This also satisfies the required Stack + undo inventory use case.

### Implementation file
- `src/dsa/linear/Stack.js`

### Key methods
- `push(item)`
- `pop()`
- `peek()`
- `isEmpty()`
- `size()`

### Where used in app
- `src/context/DataContext.jsx`
  - `dsa.undoStack = new Stack()`
  - `adjustInventory()` pushes an undo action after successful Firestore transaction
  - `undoLastInventoryChange()` pops from stack and restores previous quantity in Firestore
- `src/pages/inventory/Inventory.jsx`
  - shows undo stack size and "Undo Last" button
- `src/pages/dsa/StackViz.jsx`
  - visualizes stack operations and live inventory undo stack

### How it works here
When a stock adjustment succeeds, an action object (productId, previousQuantity, newQuantity, type, etc.) is pushed onto the stack. Undo pops the latest action and runs a Firestore transaction to restore the previous quantity, then writes a reversal transaction record.

### Complexity
- Push/Pop/Peek/IsEmpty: O(1)
- Space: O(n)

---

## 4. Queue

### What it is
A FIFO (First-In, First-Out) data structure.

### Why it is used
Orders should be processed in arrival order. A queue naturally models pending order processing and satisfies the required FIFO order workflow.

### Implementation file
- `src/dsa/linear/Queue.js`

### Key methods
- `enqueue(item)`
- `dequeue()`
- `front()`
- `isEmpty()`
- `size()`

### Where used in app
- `src/context/DataContext.jsx`
  - `dsa.orderQueue = new Queue()`
  - rebuilt with Pending/Processing orders sorted by createdAt
  - `patchData`/order creation flow enqueues new orders
- `src/pages/orders/Orders.jsx`
  - on create: `dsa.orderQueue.enqueue(newOrder)`
  - when advancing Pending -> Processing, checks front and dequeues if matching
- `src/pages/dsa/QueueViz.jsx`
  - visualizes queue operations and live order queue

### How it works here
Orders loaded from Firestore are filtered to active processing states and enqueued in FIFO order. New orders are enqueued. The queue visualizer and order module demonstrate FIFO behavior.

### Complexity
- Enqueue/Dequeue/Front: O(1) amortized
- Space: O(n)

---

## 5. Binary Search Tree (BST)

### What it is
A binary tree where left child keys are less than node key and right child keys are greater (based on comparator). Enables ordered insertion/search/traversal.

### Why it is used
Products need an indexed searchable structure by name/key for DSA demonstration and fast structured lookup behavior compared to linear scans in concept. It also supports required traversals.

### Implementation file
- `src/dsa/trees/BST.js`

### Key methods
- `insert(key, value)`
- `search(key)`
- `delete(key)`
- `inorder()`, `preorder()`, `postorder()`

### Where used in app
- `src/context/DataContext.jsx`
  - `dsa.bst = new BinarySearchTree(...)`
  - built from products (`name.toLowerCase()` as key)
  - updated on product create/update/delete
- `src/pages/products/Products.jsx`
  - inserts/updates/deletes BST entries on product CRUD
- `src/pages/dsa/BSTViz.jsx`
  - interactive insert/search/delete and traversal display

### How it works here
Each product is indexed in BST by lowercase name. The visualizer demonstrates BST operations and traversals on actual BST class instances.

### Complexity
- Average: O(log n) insert/search/delete
- Worst case: O(n) (unbalanced)
- Traversals: O(n)
- Space: O(n)

---

## 6. AVL Tree

### What it is
A self-balancing Binary Search Tree. After insert/delete, it checks balance factors and performs rotations to keep height balanced.

### Why it is used
BST can degrade to O(n). AVL guarantees O(log n) operations by balancing. StockSphere uses it as a balanced product index (SKU/ID), satisfying the AVL and rotation demonstration requirement.

### Implementation file
- `src/dsa/trees/AVLTree.js`

### Key methods
- `insert(key, value)`
- `delete(key)`
- `search(key)`
- `getHeight(node)`
- `getBalance(node)`
- `rotateLeft(node)`
- `rotateRight(node)`
- `inorder()`

### Rotation cases handled
- **LL**: right rotation
- **RR**: left rotation
- **LR**: left rotate child, then right rotate node
- **RL**: right rotate child, then left rotate node

### Where used in app
- `src/context/DataContext.jsx`
  - `dsa.avl = new AVLTree(...)` keyed by SKU/ID
  - rebuilt and updated on product changes
- `src/pages/products/Products.jsx`
  - insert/update/delete in AVL on product CRUD
- `src/pages/dsa/AVLViz.jsx`
  - shows heights, balance factors, rotation log, and operations

### How it works here
Products are indexed by SKU in AVL. On insert/delete, balance factors are computed; if imbalance occurs, appropriate rotation(s) are applied. The visualizer logs rotations so LL/RR/LR/RL can be demonstrated.

### Complexity
- Insert/Search/Delete: O(log n)
- Space: O(n)

---

## 7. Min-Heap

### What it is
A complete binary heap where parent priority is <= children priority (min at root).

### Why it is used
Low-stock items need prioritization. Products closest to/out below minimum stock should be surfaced first. Min-Heap efficiently gives highest-urgency item at root.

### Implementation file
- `src/dsa/heaps/MinHeap.js`

### Key methods
- `insert(value)`
- `extractMin()`
- `peek()`
- `heapifyUp(index)`
- `heapifyDown(index)`
- `buildHeap(array)`

### Where used in app
- `src/context/DataContext.jsx`
  - builds min-heap from products using stock/minStock ratio as priority
- `src/pages/inventory/LowStock.jsx`
  - builds MinHeap and extracts items in priority order for restock queue
- `src/pages/dsa/HeapViz.jsx`
  - interactive min-heap operations and live low-stock priority view

### How it works here
Each product gets a priority based on quantity relative to minimum stock. Lower priority value = more urgent. `buildHeap` creates heap; extracting min repeatedly yields prioritized restock order.

### Complexity
- Insert/ExtractMin/Heapify: O(log n)
- Peek: O(1)
- BuildHeap: O(n)
- Space: O(n)

---

## 8. Max-Heap

### What it is
A complete binary heap where the highest-priority element is at root.

### Why it is used
Used to identify highest-selling/highest-value products. Max-Heap makes top item retrieval efficient.

### Implementation file
- `src/dsa/heaps/MaxHeap.js`

### Key methods
- `insert(value)`
- `extractMax()`
- `peek()`
- `heapifyUp(index)`
- `heapifyDown(index)`
- `buildHeap(array)`

### Where used in app
- `src/context/DataContext.jsx`
  - builds max-heap based on sales counts from orders
- `src/pages/dsa/HeapViz.jsx`
  - interactive max-heap operations and live highest inventory value view

### How it works here
Products are scored by sales/value priority; `buildHeap` organizes them so the max-priority product is at root. `extractMax` returns top-priority items in descending order.

### Complexity
- Insert/ExtractMax/Heapify: O(log n)
- Peek: O(1)
- BuildHeap: O(n)
- Space: O(n)

---

## 9. Graph (Adjacency List) + BFS + DFS

### What it is
A graph represents entities (vertices) and connections (edges). Adjacency list stores neighbors per vertex. BFS explores level-by-level; DFS explores depth-first.

### Why it is used
Warehouses form a logistics network. Graph modeling enables connectivity visualization, traversal, and route finding. BFS/DFS demonstrate traversal strategies required by the project.

### Implementation file
- `src/dsa/graphs/Graph.js`

### Key methods
- `addVertex`, `addEdge`, `removeVertex`, `removeEdge`, `getNeighbors`
- `BFS(startId)`
- `DFS(startId)`

### Where used in app
- `src/context/DataContext.jsx`
  - builds `warehouseGraph` from warehouses and connections
- `src/pages/warehouses/WarehouseNetwork.jsx`
  - manages warehouse connections, runs BFS/DFS/Dijkstra on actual Graph
- `src/pages/dsa/GraphViz.jsx`
  - interactive graph visualizer using actual Graph class

### How it works here
Each warehouse becomes a vertex. Connections become weighted undirected edges. BFS uses a queue to visit neighbors level-wise; DFS uses recursion/stack behavior to go deep before backtracking.

### Complexity
- BFS: O(V + E) time, O(V) space
- DFS: O(V + E) time, O(V) space
- Adjacency list space: O(V + E)

---

## 10. Dijkstra's Shortest Path Algorithm

### What it is
A shortest-path algorithm for weighted graphs with non-negative edge weights. It repeatedly selects the unvisited node with smallest tentative distance and relaxes edges.

### Why it is used
In warehouse logistics, finding the shortest/lowest-cost route between two warehouses is a real business use case. This satisfies the graph algorithm requirement and has clear practical value.

### Implementation file
- `src/dsa/graphs/Dijkstra.js`

### Function
- `dijkstra(graph, startId, endId)` returns `{ distance, path, distances, previous }`

### Where used in app
- `src/pages/warehouses/WarehouseNetwork.jsx`
  - user selects source/destination and runs Dijkstra
- `src/pages/dsa/GraphViz.jsx`
  - interactive Dijkstra execution and path display

### How it works here
The algorithm initializes distances to Infinity, sets source to 0, and repeatedly picks the closest unvisited vertex. For each neighbor, it relaxes `alt = dist[current] + weight`. After completion, it reconstructs path by following `previous` pointers from destination to source.

### Complexity
- Time: O(V²) (array-based minimum selection)
- Space: O(V)

---

## 11. Linear Search

### What it is
Sequentially checks each element until target is found or list ends.

### Why it is used
Simple baseline search for unsorted data. Useful for comparison with binary search and for demonstrating search metrics (comparisons).

### Implementation file
- `src/dsa/algorithms/Searching.js` (`linearSearch`)

### Where used in app
- `src/pages/dsa/SortingSearchingViz.jsx` - runs linear search on array
- `src/dsa/benchmarks/Benchmark.js` - search benchmark comparison

### How it works here
Iterates through array, increments comparison count each check, returns found index/value and steps.

### Complexity
- Time: O(n)
- Space: O(1)

---

## 12. Binary Search (Iterative + Recursive)

### What it is
Searches a **sorted** array by repeatedly halving the search interval.

### Why it is used
Efficient search for sorted datasets. Included to compare against linear search and to satisfy recursive algorithm requirement (recursive binary search).

### Implementation file
- `src/dsa/algorithms/Searching.js`
  - `binarySearch(...)` (iterative)
  - `recursiveBinarySearch(...)` (recursive)

### Where used in app
- `src/pages/dsa/SortingSearchingViz.jsx` - runs binary search on sorted copy
- `src/dsa/benchmarks/Benchmark.js` - benchmark comparison
- DSA/academic demonstration for recursion

### How it works here
Maintains `left/right` bounds, computes `mid`, compares mid value with target, and narrows to left or right half. Recursive version does same with recursive calls.

### Complexity
- Time: O(log n)
- Space: O(1) iterative, O(log n) recursive call stack

---

## 13. Sorting Algorithms

### What they are
Custom implementations of five sorting algorithms, all operating on array copies and returning metrics.

### Why they are used
To demonstrate algorithmic tradeoffs (time/space/comparisons/swaps) and for report/data processing/benchmarking in the DSA Lab. Merge Sort is also used in Reports for actual report sorting.

### Implementation file
- `src/dsa/algorithms/Sorting.js`

### Algorithms implemented
- `bubbleSort` - O(n²), O(1)
- `selectionSort` - O(n²), O(1)
- `insertionSort` - O(n²), O(1)
- `mergeSort` - O(n log n), O(n)
- `quickSort` - Avg O(n log n), Worst O(n²), O(log n) avg space

### Where used in app
- `src/pages/analytics/Reports.jsx` - uses `mergeSort` to sort report rows
- `src/pages/dsa/SortingSearchingViz.jsx` - runs selected sort, shows metrics and bars
- `src/dsa/benchmarks/Benchmark.js` - benchmarks all sorting algorithms

### How it works here
Each function clones input, performs sorting with a comparator, tracks comparisons and swaps/moves, and returns `{ array, comparisons, swaps }`. Independent copies ensure fair benchmarking.

### Complexity
See per-algorithm above.

---

## 14. Recursion

### What it is
A technique where a function calls itself with a smaller/simpler input until a base case is reached.

### Why it is used
Required academically and useful for tree/graph traversal and divide-and-conquer logic (binary search, DFS, factorial).

### Implementation file
- `src/dsa/algorithms/Recursion.js`

### Functions
- `recursiveFactorial(n)`
- `factorialSteps(n)` - returns step trace for demonstration
- `recursiveDFS(graph, startId)`

### Where used in app
- BST/AVL traversals are recursive (`src/dsa/trees/BST.js`, `src/dsa/trees/AVLTree.js`)
- Graph DFS uses recursive traversal (`src/dsa/graphs/Graph.js`, also recursive utility)
- Recursive binary search in `src/dsa/algorithms/Searching.js`
- DSA Lab/benchmarks demonstrate recursion concepts

### How it works here
Recursive functions define base cases to stop recursion and recursive cases to reduce problem size. Traversals recurse into child nodes/neighbors while tracking visited/order.

### Complexity
- Factorial: O(n) time, O(n) stack space
- Recursive DFS: O(V+E) time, O(V) space
- Recursive binary search: O(log n) time, O(log n) stack space

---

## 15. Benchmarking

### What it is
A performance comparison utility that runs algorithms on datasets and measures time/operations.

### Why it is used
To empirically compare algorithm efficiency and support the academic DSA analysis requirement.

### Implementation file
- `src/dsa/benchmarks/Benchmark.js`

### Functions
- `generateDataset(size)`
- `benchmarkSorting(sizes = [100,1000,10000])`
- `benchmarkSearching(size = 10000)`

### Where used in app
- `src/pages/dsa/Benchmarking.jsx`
  - runs benchmarks on button click
  - displays chart and tables with time, comparisons, swaps, complexity

### How it works here
Generates random datasets, runs each algorithm on independent copies, measures time using `performance.now()`, and returns structured results for UI charts/tables.

### Complexity
Depends on algorithm being benchmarked; benchmark runner overhead is small relative to measured operations.

---

## 16. Cross-Cutting Integration Summary

### Central integration point
- `src/context/DataContext.jsx` is the main bridge between Firestore data and in-memory DSA structures.

### DSA structures held in DataContext
- `productList` (SinglyLinkedList)
- `transactionList` (DoublyLinkedList)
- `undoStack` (Stack)
- `orderQueue` (Queue)
- `bst` (BinarySearchTree)
- `avl` (AVLTree)
- `minHeap` (MinHeap)
- `maxHeap` (MaxHeap)
- `warehouseGraph` (Graph)

### Synchronization rule
- Load from Firestore -> rebuild DSA structures.
- On successful mutation -> patch local state and update relevant DSA structure.
- Critical inventory/order operations use Firestore transactions for consistency.
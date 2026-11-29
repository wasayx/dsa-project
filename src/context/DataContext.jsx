import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  collection, doc, getDocs, getDoc, setDoc, addDoc, updateDoc, deleteDoc,
  serverTimestamp, runTransaction, writeBatch, query, orderBy, onSnapshot,
} from 'firebase/firestore';
import { db, firebaseConfigured } from '../firebase/config.js';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';
import { SinglyLinkedList } from '../dsa/linear/LinkedList.js';
import { DoublyLinkedList } from '../dsa/linear/DoublyLinkedList.js';
import { Stack } from '../dsa/linear/Stack.js';
import { Queue } from '../dsa/linear/Queue.js';
import { BinarySearchTree } from '../dsa/trees/BST.js';
import { AVLTree } from '../dsa/trees/AVLTree.js';
import { MinHeap } from '../dsa/heaps/MinHeap.js';
import { MaxHeap } from '../dsa/heaps/MaxHeap.js';
import { Graph } from '../dsa/graphs/Graph.js';
import { generateId, generateSKU } from '../utils/constants.js';

const DataContext = createContext(null);

const COLLECTIONS = ['products', 'categories', 'orders', 'customers', 'suppliers', 'warehouses', 'transactions', 'notifications', 'users'];

function mapDoc(d) { return { id: d.id, ...d.data() }; }

export function DataProvider({ children }) {
  const { user, profile } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState({
    products: [], categories: [], orders: [], customers: [], suppliers: [],
    warehouses: [], transactions: [], notifications: [], users: [],
  });

  // DSA structures - kept in refs to persist across renders
  const dsa = useRef({
    productList: new SinglyLinkedList(),
    transactionList: new DoublyLinkedList(),
    undoStack: new Stack(),
    orderQueue: new Queue(),
    bst: new BinarySearchTree((a, b) => String(a).localeCompare(String(b))),
    avl: new AVLTree((a, b) => String(a).localeCompare(String(b))),
    minHeap: new MinHeap((a, b) => a.priority - b.priority),
    maxHeap: new MaxHeap((a, b) => b.priority - a.priority), // a before b when a.priority > b.priority? our MaxHeap uses compareFn < 0 means a above b
    warehouseGraph: new Graph(),
  });

  const rebuildDSA = useCallback((nextData) => {
    const s = dsa.current;
    s.productList.fromArray(nextData.products || []);
    s.transactionList.fromArray((nextData.transactions || []).slice().sort((a, b) => {
      const ta = a.createdAt?.toMillis?.() || new Date(a.createdAt || 0).getTime() || 0;
      const tb = b.createdAt?.toMillis?.() || new Date(b.createdAt || 0).getTime() || 0;
      return ta - tb;
    }));
    s.bst.fromArray(nextData.products || [], (p) => String(p.name || '').toLowerCase(), (p) => p);
    s.avl.fromArray(nextData.products || [], (p) => String(p.sku || p.id || ''), (p) => p);

    // MinHeap: low stock priority (lower quantity relative to minStock => higher priority / smaller value)
    const minItems = (nextData.products || []).map((p) => {
      const qty = Number(p.quantity || 0);
      const min = Number(p.minimumStock || 0);
      const priority = min > 0 ? qty / min : (qty > 0 ? 999 : 0); // lower is more urgent
      return { priority, product: p, id: p.id, name: p.name, quantity: qty, minimumStock: min };
    });
    s.minHeap.buildHeap(minItems);

    // MaxHeap: highest selling - based on order items
    const sales = {};
    (nextData.orders || []).forEach((o) => {
      if (['Cancelled', 'Returned'].includes(o.status)) return;
      (o.items || []).forEach((item) => {
        const k = item.productId || item.name;
        sales[k] = (sales[k] || 0) + Number(item.quantity || 0);
      });
    });
    const maxItems = (nextData.products || []).map((p) => ({
      priority: sales[p.id] || 0,
      product: p,
      id: p.id,
      name: p.name,
      sold: sales[p.id] || 0,
    }));
    s.maxHeap.buildHeap(maxItems);

    // Order queue - pending/processing orders FIFO by createdAt
    s.orderQueue.clear();
    const queueOrders = (nextData.orders || [])
      .filter((o) => ['Pending', 'Processing'].includes(o.status))
      .sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() || new Date(a.createdAt || 0).getTime() || 0;
        const tb = b.createdAt?.toMillis?.() || new Date(b.createdAt || 0).getTime() || 0;
        return ta - tb;
      });
    queueOrders.forEach((o) => s.orderQueue.enqueue(o));

    // Warehouse graph
    s.warehouseGraph.clear();
    (nextData.warehouses || []).forEach((w) => s.warehouseGraph.addVertex(w.id, w));
    (nextData.warehouses || []).forEach((w) => {
      (w.connections || []).forEach((c) => {
        if (c.to && s.warehouseGraph.vertices.has(c.to)) {
          s.warehouseGraph.addEdge(w.id, c.to, Number(c.weight || 1));
        }
      });
    });
  }, []);

  const refresh = useCallback(async () => {
    if (!firebaseConfigured || !db) { setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const results = await Promise.all(COLLECTIONS.map(async (name) => {
        try {
          const snap = await getDocs(collection(db, name));
          return [name, snap.docs.map(mapDoc)];
        } catch (e) {
          console.warn(`Failed to load collection ${name}:`, e.message);
          return [name, null];
        }
      }));
      const next = {};
      results.forEach(([name, value]) => { if (value !== null) next[name] = value; });
      setData((prev) => {
        const merged = { ...prev, ...next };
        rebuildDSA(merged);
        return merged;
      });
    } catch (e) {
      console.error('Data load error', e);
      setError(e.message);
      toast.error(`Failed to load data: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [rebuildDSA, toast]);

  useEffect(() => {
    if (user && profile) refresh();
    else if (!user) { setLoading(false); }
  }, [user, profile?.uid]); // eslint-disable-line

  // rebuild DSA whenever data changes
  useEffect(() => { rebuildDSA(data); }, [data, rebuildDSA]);

  const patchData = useCallback((name, updater) => {
    setData((prev) => ({ ...prev, [name]: typeof updater === 'function' ? updater(prev[name]) : updater }));
  }, []);

  const notify = useCallback(async (title, message, type = 'info') => {
    try {
      const payload = { title, message, type, read: false, createdAt: serverTimestamp() };
      const refDoc = await addDoc(collection(db, 'notifications'), payload);
      patchData('notifications', (prev) => [{ id: refDoc.id, ...payload, createdAt: new Date() }, ...prev]);
    } catch (e) { console.error('notify error', e); }
  }, [patchData]);

  // Generic CRUD helpers
  const createRecord = useCallback(async (name, payload, id = null) => {
    const dataPayload = { ...payload, updatedAt: serverTimestamp(), createdAt: serverTimestamp() };
    if (id) {
      await setDoc(doc(db, name, id), dataPayload);
      const rec = { id, ...dataPayload, createdAt: new Date(), updatedAt: new Date() };
      patchData(name, (prev) => [rec, ...prev.filter((x) => x.id !== id)]);
      return rec;
    }
    const refDoc = await addDoc(collection(db, name), dataPayload);
    const rec = { id: refDoc.id, ...dataPayload, createdAt: new Date(), updatedAt: new Date() };
    patchData(name, (prev) => [rec, ...prev]);
    return rec;
  }, [patchData]);

  const updateRecord = useCallback(async (name, id, payload) => {
    const dataPayload = { ...payload, updatedAt: serverTimestamp() };
    await updateDoc(doc(db, name, id), dataPayload);
    patchData(name, (prev) => prev.map((x) => x.id === id ? { ...x, ...payload, updatedAt: new Date() } : x));
    return { id, ...payload };
  }, [patchData]);

  const deleteRecord = useCallback(async (name, id) => {
    await deleteDoc(doc(db, name, id));
    patchData(name, (prev) => prev.filter((x) => x.id !== id));
    return true;
  }, [patchData]);

  // Inventory adjustment with transaction consistency
  const adjustInventory = useCallback(async ({ productId, type, quantity, reason, relatedOrderId = null }) => {
    if (!user) throw new Error('Not authenticated');
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) throw new Error('Quantity must be a positive number');

    const result = await runTransaction(db, async (tx) => {
      const pRef = doc(db, 'products', productId);
      const pSnap = await tx.get(pRef);
      if (!pSnap.exists()) throw new Error('Product not found');
      const product = { id: pSnap.id, ...pSnap.data() };
      const prevQty = Number(product.quantity || 0);
      let newQty = prevQty;
      if (type === 'Stock In' || type === 'Transfer In' || type === 'Order Restock') newQty = prevQty + qty;
      else if (type === 'Stock Out' || type === 'Transfer Out' || type === 'Order Deduction') newQty = prevQty - qty;
      else if (type === 'Adjustment') newQty = qty; // absolute set
      else newQty = prevQty + qty;
      if (newQty < 0) throw new Error(`Insufficient stock for ${product.name}. Available: ${prevQty}`);

      tx.update(pRef, { quantity: newQty, updatedAt: serverTimestamp() });
      const tRef = doc(collection(db, 'transactions'));
      const txRecord = {
        productId,
        productName: product.name,
        sku: product.sku || '',
        type,
        quantity: qty,
        previousQuantity: prevQty,
        newQuantity: newQty,
        reason: reason || '',
        relatedOrderId,
        userId: user.uid,
        userName: profile?.name || user.email,
        createdAt: serverTimestamp(),
      };
      tx.set(tRef, txRecord);
      return { txId: tRef.id, txRecord, prevQty, newQty, productName: product.name };
    });

    // push undo action onto stack
    dsa.current.undoStack.push({
      kind: 'inventory',
      productId,
      previousQuantity: result.prevQty,
      newQuantity: result.newQty,
      type,
      quantity: Number(quantity),
      reason,
      txId: result.txId,
      timestamp: Date.now(),
    });

    patchData('products', (prev) => prev.map((p) => p.id === productId ? { ...p, quantity: result.newQty } : p));
    patchData('transactions', (prev) => [{ id: result.txId, ...result.txRecord, createdAt: new Date() }, ...prev]);
    await notify('Inventory Updated', `${result.productName}: ${result.prevQty} → ${result.newQty} (${type})`, 'info');
    return result;
  }, [user, profile, patchData, notify]);

  const undoLastInventoryChange = useCallback(async () => {
    const action = dsa.current.undoStack.pop();
    if (!action) throw new Error('Nothing to undo');
    if (action.kind !== 'inventory') throw new Error('Unsupported undo action');

    const result = await runTransaction(db, async (tx) => {
      const pRef = doc(db, 'products', action.productId);
      const pSnap = await tx.get(pRef);
      if (!pSnap.exists()) throw new Error('Product no longer exists');
      const product = { id: pSnap.id, ...pSnap.data() };
      const currentQty = Number(product.quantity || 0);
      const restoredQty = Number(action.previousQuantity);
      // restore to previousQuantity regardless of current, but ensure not negative
      if (restoredQty < 0) throw new Error('Invalid undo state');
      tx.update(pRef, { quantity: restoredQty, updatedAt: serverTimestamp() });
      const tRef = doc(collection(db, 'transactions'));
      const txRecord = {
        productId: action.productId,
        productName: product.name,
        sku: product.sku || '',
        type: 'Adjustment',
        quantity: Math.abs(currentQty - restoredQty),
        previousQuantity: currentQty,
        newQuantity: restoredQty,
        reason: `Undo: ${action.type} (${action.reason || 'no reason'})`,
        relatedOrderId: null,
        userId: user.uid,
        userName: profile?.name || user.email,
        createdAt: serverTimestamp(),
      };
      tx.set(tRef, txRecord);
      return { txId: tRef.id, txRecord, restoredQty, currentQty, productName: product.name };
    });

    patchData('products', (prev) => prev.map((p) => p.id === action.productId ? { ...p, quantity: result.restoredQty } : p));
    patchData('transactions', (prev) => [{ id: result.txId, ...result.txRecord, createdAt: new Date() }, ...prev]);
    await notify('Undo Applied', `${result.productName} restored to ${result.restoredQty}`, 'warning');
    return result;
  }, [user, profile, patchData, notify]);

  const value = useMemo(() => ({
    ...data,
    loading, error, refresh,
    dsa: dsa.current,
    createRecord, updateRecord, deleteRecord, notify,
    adjustInventory, undoLastInventoryChange,
    patchData,
  }), [data, loading, error, refresh, createRecord, updateRecord, deleteRecord, notify, adjustInventory, undoLastInventoryChange, patchData]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}

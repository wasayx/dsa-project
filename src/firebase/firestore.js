import {
  collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, limit, serverTimestamp, writeBatch, runTransaction,
  onSnapshot, Timestamp,
} from 'firebase/firestore';
import { db } from './config.js';

export const ts = serverTimestamp;
export { Timestamp };

export function col(name) {
  return collection(db, name);
}

export function ref(name, id) {
  return doc(db, name, id);
}

export async function getById(name, id) {
  const snap = await getDoc(ref(name, id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function getAll(name, constraints = []) {
  const q = constraints.length ? query(col(name), ...constraints) : col(name);
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function createDoc(name, data, id = null) {
  const payload = { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
  if (id) {
    await setDoc(ref(name, id), payload);
    return { id, ...payload };
  }
  const docRef = await addDoc(col(name), payload);
  return { id: docRef.id, ...payload };
}

export async function setDocWithId(name, id, data, merge = false) {
  const payload = { ...data, updatedAt: serverTimestamp() };
  if (!merge) payload.createdAt = data.createdAt || serverTimestamp();
  await setDoc(ref(name, id), payload, { merge });
  return { id, ...payload };
}

export async function updateById(name, id, data) {
  const payload = { ...data, updatedAt: serverTimestamp() };
  await updateDoc(ref(name, id), payload);
  return { id, ...payload };
}

export async function removeById(name, id) {
  await deleteDoc(ref(name, id));
  return true;
}

export function listenCollection(name, constraints, callback, onError) {
  const q = constraints?.length ? query(col(name), ...constraints) : col(name);
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  }, onError);
}

export { query, where, orderBy, limit, writeBatch, runTransaction, doc, getDoc, getDocs, collection, serverTimestamp, onSnapshot };

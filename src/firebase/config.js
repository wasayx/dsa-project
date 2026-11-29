import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyC4lT1QPcdDZZSD6q_2iVNztf3lOcDa_ow',
  authDomain: 'inventory-mgmt-47179.firebaseapp.com',
  projectId: 'inventory-mgmt-47179',
  storageBucket: 'inventory-mgmt-47179.firebasestorage.app',
  messagingSenderId: '961201175594',
  appId: '1:961201175594:web:e6ebf0e875636082b45753',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
export const firebaseConfigured = true;
export const missingFirebaseConfig = [];

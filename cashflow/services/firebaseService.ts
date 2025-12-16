import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getFirestore, doc, setDoc, onSnapshot, Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "barlastestcashflow.firebaseapp.com",
  databaseURL: "https://barlastestcashflow-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "barlastestcashflow",
  storageBucket: "barlastestcashflow.firebasestorage.app",
  messagingSenderId: "457571851448",
  appId: "1:457571851448:web:11510e555d43fa2041284d"
};

// Global variables to store initialized instances
let firebaseApp: FirebaseApp;
let firestoreDb: Firestore;

const initializeFirebase = () => {
  try {
    firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    firestoreDb = getFirestore(firebaseApp);
    return firestoreDb;
  } catch (error) {
    console.error("Firebase Initialization Error:", error);
    return null;
  }
};

// Get database instance
const db = initializeFirebase();

export const syncPath = (path: string, callback: (data: any) => void) => {
  if (!db) {
    console.error("Firestore database is not initialized. Check your Firebase config and connection.");
    return () => {};
  }

  try {
    const parts = path.split('/');
    if (parts.length < 2) return () => {};
    
    const [collection, documentId] = parts;
    const docRef = doc(db, collection, documentId);
    
    return onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data().value);
      } else {
        callback(null);
      }
    }, (error) => {
      console.error(`Firestore Sync Error [${path}]:`, error);
    });
  } catch (err) {
    console.error(`Firestore Sync Setup Error [${path}]:`, err);
    return () => {};
  }
};

export const updatePath = async (path: string, data: any) => {
  if (!db || data === undefined) return;
  
  try {
    const parts = path.split('/');
    if (parts.length < 2) return;
    
    const [collection, documentId] = parts;
    const docRef = doc(db, collection, documentId);
    
    await setDoc(docRef, { 
      value: data,
      lastUpdate: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    console.error(`Firestore Update Error [${path}]:`, error);
  }
};

export default db;
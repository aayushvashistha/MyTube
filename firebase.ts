// Fix: Add a triple-slash directive to include Vite client types. This provides type definitions for `import.meta.env` and resolves TypeScript errors.
/// <reference types="vite/client" />

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCYPz_hhEeBeyeomZSalJgzcpmKxKpys8o",
  authDomain: "ai-coach-b0e4a.firebaseapp.com",
  projectId: "ai-coach-b0e4a",
  storageBucket: "ai-coach-b0e4a.firebasestorage.app",
  messagingSenderId: "422455627812",
  appId: "1:422455627812:web:08ae382ce96d8d9d6e48b1",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };
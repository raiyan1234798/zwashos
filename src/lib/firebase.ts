import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDWa5cssihjt5BOefvGpUro0fpXd9XdaxI",
  authDomain: "zwashos.firebaseapp.com",
  projectId: "zwashos",
  storageBucket: "zwashos.firebasestorage.app",
  messagingSenderId: "195269329531",
  appId: "1:195269329531:web:2478aa4ee1308da75a58de",
  measurementId: "G-82M0Q3MGZS"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db   = getFirestore(app);
export const storage = getStorage(app);

/* ── Firestore collection paths ── */
export const COLLECTIONS = {
  USERS:    'users',
  LEADS:    'leads',
  CLIENTS:  'clients',
  PROJECTS: 'projects',
  MEETINGS: 'meetings',
  INVOICES: 'invoices',
  TICKETS:  'tickets',
  MESSAGES: 'messages',
  WIKI:     'wiki_articles',
} as const;

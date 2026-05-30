import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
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
export const db = getFirestore(app);

// firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-app.js";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut 
} from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc 
} from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";

// ✅ Your Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyCN2hYYYGj92dj9AVgioCU2Q7DfjkAov3E",
  authDomain: "apna-parivar-e36b6.firebaseapp.com",
  projectId: "apna-parivar-e36b6",
  storageBucket: "apna-parivar-e36b6.firebasestorage.app",
  messagingSenderId: "391965343885",
  appId: "1:391965343885:web:35538f74afe72fa674e2c4",
  measurementId: "G-HB0HP4VQWS"
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const db = getFirestore(app);

// ✅ Export everything for other scripts
export { app, auth, provider, db, signInWithPopup, signOut, doc, setDoc, getDoc };

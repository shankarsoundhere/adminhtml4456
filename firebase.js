import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
  getDoc,
  getDocs,
  setDoc,
  query,
  orderBy,
  limit,
  writeBatch
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAdUs4fWPVsxCxCEm8hnClFBC49NpBXZUI",
  authDomain: "sound-369.firebaseapp.com",
  projectId: "sound-369",
  storageBucket: "sound-369.appspot.com",
  messagingSenderId: "628575895406",
  appId: "1:628575895406:web:cb75494ad2364515f50b7f"
};

const ADMIN_UID = "9Y4TcqA9f6dM1wNCcyju9AuKni53";

const app = initializeApp(firebaseConfig, "adminApp");
const db = getFirestore(app);
const auth = getAuth(app);

export {
  app,
  db,
  auth,
  ADMIN_UID,
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
  getDoc,
  getDocs,
  setDoc,
  query,
  orderBy,
  limit,
  writeBatch,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
};

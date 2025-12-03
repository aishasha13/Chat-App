import { initializeApp } from "firebase/app";

import {
  initializeAuth,
  getReactNativePersistence,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";

import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  CollectionReference,
  DocumentData,
} from "firebase/firestore";

import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyDJ1tTW41pc4WYfE4Ks6XgFCepl60JX9qM",
  authDomain: "chatapp-4a7ac.firebaseapp.com",
  projectId: "chatapp-4a7ac",
  storageBucket: "chatapp-4a7ac.appspot.com",
  messagingSenderId: "458714350198",
  appId: "1:458714350198:android:49fe90d0a098f0d34f1557",
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);

export const messagesCollection =
  collection(db, "messages") as CollectionReference<DocumentData>;

export {
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
};

// firebase.js (module)
// Replace this config block with your project's config if different.
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-analytics.js";
import { getFirestore, collection, addDoc, doc, setDoc, updateDoc, deleteDoc, onSnapshot, getDoc, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyC2rEpy8zVwvrxAqI2okRjhoxnQWeoRT-w",
  authDomain: "pegasusfashion-3723f.firebaseapp.com",
  projectId: "pegasusfashion-3723f",
  storageBucket: "pegasusfashion-3723f.appspot.com",
  messagingSenderId: "1077330758871",
  appId: "1:1077330758871:web:b15c3c83dd1a7fc5cb3492",
  measurementId: "G-T8PR91D69R"
};

const app = initializeApp(firebaseConfig);
try { getAnalytics(app); } catch(e){ /* analytics may fail in some environments */ }
const db = getFirestore(app);
const storage = getStorage(app);

const productsCollection = collection(db, "products");

export { app, db, storage, productsCollection, collection, addDoc, doc, setDoc, updateDoc, deleteDoc, onSnapshot, storageRef, uploadBytes, getDownloadURL, getDoc, getDocs, query, orderBy };

// Firebase Configuration v2
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
    getFirestore,
    doc,
    getDoc,
    setDoc,
    collection,
    query,
    where,
    getDocs,
    deleteDoc,
    updateDoc,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

console.log("firebase-config.js loaded - version with onSnapshot");

const firebaseConfig = {
    apiKey: "AIzaSyBcZCbggQ8QZVhx0IeshO8nMSjl7r4DsWE",
    authDomain: "qstatic.firebaseapp.com",
    projectId: "qstatic",
    storageBucket: "qstatic.firebasestorage.app",
    messagingSenderId: "304916953620",
    appId: "1:304916953620:web:d923c5c97693a4f4104501"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db, doc, getDoc, setDoc, collection, query, where, getDocs, deleteDoc, updateDoc, onSnapshot };

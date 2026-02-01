
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  projectId: "rep-client-portal-firebase",
  authDomain: "rep-client-portal-firebase.firebaseapp.com",
  storageBucket: "rep-client-portal-firebase.firebasestorage.app",
  apiKey: "AIzaSyDNAP9HkAxD0yN0SA8h1ajjEsbi5oYhUjE",
  messagingSenderId: "81510914432",
  appId: "1:81510914432:web:1038e38815d8de3a1bc965"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and get a reference to the service
const db = getFirestore(app);

// Initialize Cloud Storage and get a reference to the service
const storage = getStorage(app);

export { db, storage };

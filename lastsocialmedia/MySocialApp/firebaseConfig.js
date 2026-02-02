import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBGMdgL-FqeQ9qA2vMyD6cKzKmuzCFkLKg", //
  authDomain: "mysocialapp-39838.firebaseapp.com",
  projectId: "mysocialapp-39838",
  storageBucket: "mysocialapp-39838.firebasestorage.app",
  messagingSenderId: "198327127373",
  appId: "1:198327127373:web:a196f8554650382e1f3b04"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
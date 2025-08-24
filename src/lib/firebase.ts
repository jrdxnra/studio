
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAuth, browserLocalPersistence, setPersistence } from "firebase/auth";

const firebaseConfig = {
  "projectId": "devibes",
  "appId": "1:973234460437:web:f642c6debd1535b3f03b1c",
  "storageBucket": "devibes.appspot.com",
  "apiKey": "AIzaSyAcMNpUcwcVVjfx5-Y8M1P3f-B-BAvyyM0",
  "authDomain": "devibes.firebaseapp.com",
  "messagingSenderId": "973234460437"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);

// Set persistence to handle third-party cookie issues
setPersistence(auth, browserLocalPersistence);


export { db, storage, auth };

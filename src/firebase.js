import { initializeApp } from 'firebase/app'
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  getAuth,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  setDoc,
  updateDoc,
} from 'firebase/firestore'

export const ADMIN_UIDS = [
  '7t2MiZtwNpXAwvJpsPL2Fb5r5kt2',
  '7t2MiZtWnNpXAwvJpsPL2Fb5r5kt2',
]

export function isAuthorizedAdmin(user) {
  return Boolean(user && ADMIN_UIDS.includes(user.uid))
}

const firebaseConfig = {
  apiKey: import.meta.env?.VITE_FIREBASE_API_KEY || 'AIzaSyDBje0rVqzWs47wZaE9tI7U2ceqjzbc5Hs',
  authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN || 'lockin-jee.firebaseapp.com',
  projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID || 'lockin-jee',
  storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET || 'lockin-jee.firebasestorage.app',
  messagingSenderId: import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID || '1016999169954',
  appId: import.meta.env?.VITE_FIREBASE_APP_ID || '1:1016999169954:web:13aa0992d55b715568ecfb',
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
setPersistence(auth, browserLocalPersistence).catch(() => {})

export const googleProvider = new GoogleAuthProvider()

export {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onAuthStateChanged,
  setDoc,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateDoc,
}

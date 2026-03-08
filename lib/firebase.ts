import { initializeApp, getApps, FirebaseApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut as fbSignOut, onAuthStateChanged, type User } from 'firebase/auth'
import {
  getFirestore,
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  getDoc,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  where,
  type Firestore
} from 'firebase/firestore'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? 'AIzaSyC-p3ccjlBl7i78uM26krh8fRcCY4iWdUI',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? 'sheetflow-3b311.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? 'sheetflow-3b311',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? 'sheetflow-3b311.firebasestorage.app',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '112406174701',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? '1:112406174701:web:e05437e7a2b9c193a3e5e4',
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID ?? 'G-HDBHZWFVQC'
}

const isConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.apiKey !== 'demo-key')

let app: FirebaseApp | undefined
let authInstance: ReturnType<typeof getAuth> | undefined
let dbInstance: Firestore | undefined
let provider: GoogleAuthProvider | undefined

function ensureInitialized() {
  if (app) return
  
  if (!getApps().length) {
    app = initializeApp(firebaseConfig)
  } else {
    app = getApps()[0]
  }
  
  authInstance = getAuth(app)
  provider = new GoogleAuthProvider()
  dbInstance = getFirestore(app)
}

ensureInitialized()
const auth = authInstance!
const db = dbInstance!

async function signInWithGoogle() {
  ensureInitialized()
  if (!authInstance || !provider) throw new Error('Firebase not initialized')
  
  if (!isConfigured) {
    throw new Error('Firebase credentials not configured. Please create a .env.local file with your Firebase project credentials. See FIREBASE_SETUP.md for instructions.')
  }
  
  try {
    const result = await signInWithPopup(authInstance, provider)
    return result.user
  } catch (error: any) {
    const code = error?.code || ''

    if (code === 'auth/popup-blocked' || code === 'auth/cancelled-popup-request') {
      await signInWithRedirect(authInstance, provider)
      return null
    }

    if (code === 'auth/unauthorized-domain') {
      throw new Error('This domain is not authorized in Firebase Auth. Add localhost to Authorized domains in Firebase Console > Authentication > Settings.')
    }

    if (code === 'auth/operation-not-allowed') {
      throw new Error('Google sign-in is not enabled. Enable Google provider in Firebase Console > Authentication > Sign-in method.')
    }

    if (code === 'auth/invalid-api-key') {
      throw new Error('Invalid Firebase API key. Check your NEXT_PUBLIC_FIREBASE_* values in .env.local.')
    }

    throw error
  }
}

async function signOut() {
  ensureInitialized()
  if (!authInstance) throw new Error('Firebase not initialized')
  await fbSignOut(authInstance)
}

function getCurrentUser(callback: (user: User | null) => void) {
  ensureInitialized()
  if (!authInstance) {
    callback(null)
    return () => {}
  }
  
  return onAuthStateChanged(authInstance, callback)
}

export { auth, db, signInWithGoogle, signOut, getCurrentUser, collection, doc, onSnapshot, setDoc, updateDoc, getDoc, addDoc, serverTimestamp, query, orderBy, where, isConfigured }

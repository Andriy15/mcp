import { getApps, initializeApp } from "firebase/app"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || "AIzaSyBuf3cmW2lwyQ_qjgvj-Q3FUnjqEEHZzYo",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || "mcp-real-estate-project.firebaseapp.com",
  projectId: process.env.FIREBASE_PROJECT_ID || "mcp-real-estate-project",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "mcp-real-estate-project.firebasestorage.app",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "117477355844",
  appId: process.env.FIREBASE_APP_ID || "1:117477355844:web:88c5e69fc3bc5c6f81e711",
  measurementId: process.env.FIREBASE_MEASUREMENT_ID || "G-V5XB3JM20K",
}

export const firebaseApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
export const db = getFirestore(firebaseApp)

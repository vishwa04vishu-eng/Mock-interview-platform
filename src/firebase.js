/**
 * FIREBASE CONFIGURATION
 * ========================
 * Cloud Deployment & Database Module
 * Uses Firebase Firestore for cloud storage of:
 *  - User profiles
 *  - Interview sessions (questions, answers, scores)
 *  - Evaluation results and feedback reports
 *
 * Project: java-project-1-dd4c2
 */

import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore'

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDDfjBgNOLru1tfnCwX9ItPOwW8idnnGJw",
  authDomain: "java-project-1-dd4c2.firebaseapp.com",
  projectId: "java-project-1-dd4c2",
  storageBucket: "java-project-1-dd4c2.firebasestorage.app",
  messagingSenderId: "666706065048",
  appId: "1:666706065048:web:6ec6e63888c6a78a6342ed",
  measurementId: "G-PKH0BZPFC3"
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firestore
export const db = getFirestore(app)

// Initialize Authentication
export const auth = getAuth(app)

// Collection References
export const Collections = {
  USERS: 'users',
  INTERVIEWS: 'interviews',
  EVALUATIONS: 'evaluations',
  ANSWERS: 'answers'
}

// Re-export Firestore utilities
export {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  onSnapshot,
}

export default app

import { initializeApp, getApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
};

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;
let storage: FirebaseStorage | null = null;

export const isFirebaseConfigured = () => {
  return !!(
    firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.storageBucket &&
    firebaseConfig.messagingSenderId &&
    firebaseConfig.appId
  );
};

export const initializeFirebase = () => {
  try {
    if (!isFirebaseConfigured()) {
      console.warn('Firebase is not configured. Please set up your .env file with Firebase credentials.');
      console.warn('Copy .env.example to .env and fill in your Firebase project details.');
      return null;
    }

    if (!getApps().length) {
      app = initializeApp(firebaseConfig);
      console.log('Firebase app initialized successfully');
    } else {
      app = getApp();
      console.log('Firebase app already initialized');
    }

    if (app) {
      db = getFirestore(app);
      auth = getAuth(app);
      storage = getStorage(app);
      
      if (Platform.OS === 'web') {
        console.log('Firebase Auth on web - ensure proper domain configuration');
      }
    }

    return { app, db, auth, storage };
  } catch (error: any) {
    console.error('Firebase initialization error:', error);
    console.error('Error code:', error?.code);
    console.error('Error message:', error?.message);
    
    return null;
  }
};

export const getFirebaseApp = () => {
  if (!app) {
    console.warn('Firebase app not initialized');
  }
  return app;
};

export const getFirebaseDb = () => {
  if (!db) {
    throw new Error('Firebase Firestore not initialized');
  }
  return db;
};

export const getFirebaseAuth = () => {
  if (!auth) {
    throw new Error('Firebase Auth not initialized');
  }
  return auth;
};

export const getFirebaseStorage = () => {
  if (!storage) {
    throw new Error('Firebase Storage not initialized');
  }
  return storage;
};

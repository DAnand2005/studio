'use server';

import { initializeApp, getApps, getApp, FirebaseOptions } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import admin from 'firebase-admin';

// Note: This is a public config, but the API key for client-side SDK is needed.
// We'll store it in a public env var for clarity.
const firebaseConfig: FirebaseOptions = {
  "projectId": "studio-2874488049-c4300",
  "appId": "1:1080112782399:web:3444b30777cdca06266c8a",
  "apiKey": process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  "authDomain": "studio-2874488049-c4300.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "1080112782399"
};

// Initialize Firebase for client-side usage (if needed)
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

// Initialize Firebase Admin for server-side usage
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
  } catch (error) {
    console.error('Firebase admin initialization error', error);
  }
}

const adminAuth = admin.auth();

export { app, auth, adminAuth };

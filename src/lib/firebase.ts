'use server';

import { initializeApp, getApps, getApp, FirebaseOptions } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import admin from 'firebase-admin';

const firebaseConfig: FirebaseOptions = {
  "projectId": "studio-2874488049-c4300",
  "appId": "1:1080112782399:web:3444b30777cdca06266c8a",
  "apiKey": "AIzaSyAl58GVtmcu-eibJOwcKVFy2diVbgcJkJg",
  "authDomain": "studio-2874488049-c4300.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "1080112782399"
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
  });
}

const adminAuth = admin.auth();

export { app, auth, adminAuth };

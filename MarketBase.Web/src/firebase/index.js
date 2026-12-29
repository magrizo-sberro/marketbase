// src/firebase/index.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

/*
 * This file initializes Firebase for the frontend app.
 * It exports the configured Firebase app instance, auth instance, and storage instance.
 */

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// This value initializes the Firebase app instance using environment-provided configuration.
const app = initializeApp(firebaseConfig);

// This value exposes the Firebase Authentication service for sign-in/sign-out flows.
const auth = getAuth(app);

// This value exposes Firebase Storage for listing images and other file uploads.
const storage = getStorage(app);

export { app, auth, storage };

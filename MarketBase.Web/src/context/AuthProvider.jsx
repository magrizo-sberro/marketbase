import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth } from "../firebase";
import { syncUser } from "../services/userService";

const AuthContext = createContext(null);
const googleProvider = new GoogleAuthProvider();

/*
 * This provider manages the global authentication state.
 * It listens to Firebase auth changes, syncs the user with the backend, and exposes auth helpers to the app.
 */
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /*
   * This effect subscribes to Firebase auth state changes and keeps local state in sync.
   * It also syncs the signed-in user to the backend in a safe, non-blocking way.
   */
  useEffect(() => {
    let isActive = true;

    const handleAuthChange = async (user) => {
      if (!isActive) {
        return;
      }

      if (!user) {
        setFirebaseUser(null);
        setCurrentUser(null);
        setLoading(false);
        return;
      }

      setFirebaseUser(user);

      try {
        const fallbackFullName = (user.displayName || user.email || "").trim() || "User";
        const backendUser = await syncUser(fallbackFullName);

        if (!isActive) {
          return;
        }

        setCurrentUser({
          id: user.uid,
          fullName: backendUser?.fullName || fallbackFullName,
          email: user.email || "",
          ...backendUser,
        });
      } catch (error) {
        console.error("User sync failed.", error);

        if (!isActive) {
          return;
        }

        setCurrentUser({
          id: user.uid,
          fullName: (user.displayName || user.email || "").trim() || "",
          email: user.email || "",
        });
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    const unsubscribe = onAuthStateChanged(auth, handleAuthChange);

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, []);

  // This function starts the Google sign-in flow using a popup.
  const loginWithGoogle = () => signInWithPopup(auth, googleProvider);

  // This function signs the user out from Firebase.
  const logout = () => signOut(auth);

  // This function returns a Firebase ID token for API calls, or null when not authenticated.
  const getIdToken = async (forceRefresh = false) => {
    if (!firebaseUser) {
      return null;
    }

    try {
      return await firebaseUser.getIdToken(forceRefresh);
    } catch {
      return null;
    }
  };

  const contextValue = useMemo(() => {
    return { currentUser, firebaseUser, loading, loginWithGoogle, logout, getIdToken };
  }, [currentUser, firebaseUser, loading]);

  return (
    <AuthContext.Provider value={contextValue}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// This hook returns the auth context value and centralizes context consumption.
export const useAuth = () => useContext(AuthContext);

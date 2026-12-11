import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, firebaseReady } from '../services/firebase';

const AuthContext = createContext(null);

function createProfile(user, displayName = '') {
  return {
    uid: user.uid,
    email: user.email || '',
    displayName: displayName || user.displayName || '',
    dailyStepGoal: 8000,
    notificationPreferences: { dailyReminder: false },
    updatedAt: serverTimestamp(),
  };
}

async function ensureProfile(user, displayName = '') {
  const reference = doc(db, 'users', user.uid);
  const existing = await getDoc(reference);
  if (!existing.exists()) {
    await setDoc(reference, createProfile(user, displayName));
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!firebaseReady || !auth) {
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      (nextUser) => {
        setUser(nextUser);
        setLoading(false);
      },
      (error) => {
        setUser(null);
        setLoading(false);
        console.error('Firebase authentication state could not be loaded.', error);
      }
    );
    return unsubscribe;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      firebaseReady,
      async signIn(email, password) {
        const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
        await ensureProfile(credential.user);
        return credential.user;
      },
      async register(email, password, displayName) {
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(credential.user, { displayName: displayName.trim() });
        await ensureProfile(credential.user, displayName.trim());
        return credential.user;
      },
      resetPassword(email) {
        return sendPasswordResetEmail(auth, email.trim());
      },
      logout() {
        return signOut(auth);
      },
    }),
    [loading, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth, AuthProvider içinde kullanılmalıdır.');
  return context;
}

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

import { auth } from '../lib/firebase';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  signOut,
  signInAnonymously,
  updateProfile
} from 'firebase/auth';
import { motion, AnimatePresence } from 'framer-motion';

import PageLoader from '../components/PageLoader';

const AuthContext = createContext({
  user: null,
  loading: true,
  loginWithGoogle: async () => { },
  loginAsGuest: async () => { },
  logout: async () => { }
});

const googleProvider = new GoogleAuthProvider();
// Force account selection to avoid silent failures or getting stuck in stale sessions
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    // AuthProvider check failed
  }
  return context || {};
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => {
    if (typeof window !== 'undefined') {
      const hasSeen = sessionStorage.getItem('ipl_has_seen_loader');
      if (hasSeen) return false;
    }
    return true;
  });

  const markLoaderSeen = useCallback(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('ipl_has_seen_loader', 'true');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      const isLandingPage = typeof window !== 'undefined' && window.location.pathname === '/';
      if (!isLandingPage) {
        setTimeout(markLoaderSeen, 1500);
      }
    });

    return unsubscribe;
  }, [markLoaderSeen]);

  // Listen to manual skip/continue event from PageLoader
  useEffect(() => {
    const handleSkip = () => {
      markLoaderSeen();
    };
    document.addEventListener('skipIntro', handleSkip);
    return () => document.removeEventListener('skipIntro', handleSkip);
  }, [markLoaderSeen]);

  // Handle OAuth redirect result if user was redirected instead of popup
  useEffect(() => {
    getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          setUser(result.user);
        }
      })
      .catch((err) => {
        console.error('[auth] Google redirect sign-in error:', err);
      });
  }, []);

  const loginWithGoogle = async (preferRedirect = false) => {
    if (preferRedirect) {
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (popupError) {
      // If popup is blocked by the browser, fallback to redirect automatically
      if (popupError?.code === 'auth/popup-blocked') {
        console.warn('[auth] Popup blocked by browser; attempting redirect sign-in...');
        await signInWithRedirect(auth, googleProvider);
        return null;
      }
      throw popupError;
    }
  };

  const loginAsGuest = async (displayName) => {
    const result = await signInAnonymously(auth);
    await updateProfile(result.user, { displayName });
    setUser({ ...result.user, displayName });
    return result.user;
  };

  const updateDisplayName = async (newName) => {
    const trimmed = typeof newName === 'string' ? newName.trim() : '';
    if (!trimmed) {
      throw new Error('Manager name cannot be empty.');
    }
    if (!auth.currentUser) {
      throw new Error('Please sign in first to update your manager name.');
    }
    await updateProfile(auth.currentUser, { displayName: trimmed });
    setUser((prev) => ({ ...(prev || auth.currentUser), displayName: trimmed }));
    return trimmed;
  };

  const logout = () => signOut(auth);

  const value = {
    user,
    loading,
    loginWithGoogle,
    loginAsGuest,
    updateDisplayName,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeIn" }}
            className="fixed inset-0 z-[9999]"
          >
            <PageLoader />
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </AuthContext.Provider>
  );
};

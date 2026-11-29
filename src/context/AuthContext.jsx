import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { subscribeAuth, getUserProfile, loginUser, logoutUser, registerUser, resetPassword } from '../firebase/auth.js';
import { firebaseConfigured } from '../firebase/config.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!firebaseConfigured) {
      setLoading(false);
      return;
    }
    const unsub = subscribeAuth(async (fbUser) => {
      setLoading(true);
      setError(null);
      try {
        if (fbUser) {
          setUser(fbUser);
          const p = await getUserProfile(fbUser.uid);
          setProfile(p);
        } else {
          setUser(null);
          setProfile(null);
        }
      } catch (e) {
        console.error('Auth profile load error', e);
        setError(e.message);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const refreshProfile = async () => {
    if (!user) return null;
    const p = await getUserProfile(user.uid);
    setProfile(p);
    return p;
  };

  const value = useMemo(() => ({
    user,
    profile,
    role: profile?.role || null,
    loading,
    error,
    isConfigured: firebaseConfigured,
    login: loginUser,
    logout: logoutUser,
    register: registerUser,
    resetPassword,
    refreshProfile,
    hasRole: (...roles) => !!profile && roles.includes(profile.role),
  }), [user, profile, loading, error]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

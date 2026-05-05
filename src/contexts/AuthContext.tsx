"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';
import { User, onAuthStateChanged } from 'firebase/auth';

type Role = 'user' | 'organizer' | 'admin';

interface AuthContextType {
  user: User | null;
  role: Role;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  role: 'user',
  loading: true,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role>('user');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        
        // In a real app, you would fetch the user's role from the SQL DB or Firebase Custom Claims here.
        // For now, we simulate fetching the role, defaulting to 'user'.
        try {
            const response = await fetch(`/api/users/${firebaseUser.uid}/role`);
            if (response.ok) {
                const data = await response.json();
                setRole(data.role || 'user');
            } else {
                setRole('user');
            }
        } catch (e) {
            console.error("Failed to fetch role", e);
            setRole('user');
        }

      } else {
        setUser(null);
        setRole('user');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, role, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

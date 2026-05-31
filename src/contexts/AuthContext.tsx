import React, { createContext, useContext, useState } from 'react';
import type { User } from 'firebase/auth';
import type { UserProfile, Permission } from '../lib/types';
import { DEFAULT_PERMISSIONS } from '../lib/types';

interface AuthContextType {
  user:         User | null;
  userProfile:  UserProfile | null;
  loading:      boolean;
  authError:    string | null;
  signIn:       (email: string, pass: string) => Promise<void>;
  signUp:       (email: string, pass: string, name: string) => Promise<void>;
  signOut:      () => Promise<void>;
  hasPermission:(perm: Permission) => boolean;
  isAdmin:      boolean;
}

const mockUser = {
  uid: 'mock-admin-123',
  email: 'admin@zwash.co',
  displayName: 'Admin User',
  photoURL: '',
} as User;

const mockProfile: UserProfile = {
  uid: 'mock-admin-123',
  email: 'admin@zwash.co',
  displayName: 'Admin User',
  photoURL: '',
  role: 'admin',
  permissions: DEFAULT_PERMISSIONS.admin,
  approved: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const AuthContext = createContext<AuthContextType>({
  user: mockUser,
  userProfile: mockProfile,
  loading: false,
  authError: null,
  signIn: async () => {},
  signUp: async () => {},
  signOut: async () => {},
  hasPermission: () => true,
  isAdmin: true,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Hardcoded mock context for immediate access without login
  return (
    <AuthContext.Provider value={{
      user: mockUser,
      userProfile: mockProfile,
      loading: false,
      authError: null,
      signIn: async () => {},
      signUp: async () => {},
      signOut: async () => {},
      hasPermission: () => true,
      isAdmin: true,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

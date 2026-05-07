import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { login, register } from '@/api/auth';
import { fetchProfile, updateProfile as patchProfile } from '@/api/profile';
import type { UpdateProfilePayload } from '@/types/api';

export type UserSession = {
  id: string;
  bloodDotId: string;
  email: string;
  name: string;
  bloodGroup: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  phoneNumber: string;
  isAvailableDonor: boolean;
  hadTattooInPast12Months?: boolean;
  hasTestedPositiveForHiv?: boolean;
  addressLine: string;
  pincode: string;
  profileImageUrl?: string;
  lastBloodDonationDate?: string;
  donatedHistory?: Array<{
    seekerName: string;
    units: string;
    date: string;
    location: string;
    status: string;
  }>;
  receivedHistory?: Array<{
    donorName: string;
    units: string;
    date: string;
    location: string;
    status: string;
  }>;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  bloodGroup: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  phoneNumber: string;
  isAvailableDonor: boolean;
  addressLine: string;
  pincode: string;
};

type AuthContextValue = {
  session: UserSession | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (payload: RegisterInput) => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<void>;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function validateEmail(email: string): void {
  if (!email.trim() || !email.includes('@')) {
    throw new Error('Enter a valid email.');
  }
}

function validatePassword(password: string, min = 6): void {
  if (password.length < min) {
    throw new Error(`Password must be at least ${min} characters.`);
  }
}

function validatePhoneNumber(phoneNumber: string): void {
  if (!/^[0-9]{10}$/.test(phoneNumber)) {
    throw new Error('Phone number must be exactly 10 digits.');
  }
}

function validateDateOfBirth(dateOfBirth: string): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
    throw new Error('Date of birth must be in YYYY-MM-DD format.');
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<UserSession | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const signIn = useCallback(async (email: string, password: string) => {
    const e = email.trim();
    validateEmail(e);
    if (!password) throw new Error('Enter your password.');
    const response = await login({ email: e, password });
    setAccessToken(response.accessToken);
    setSession(response.user);
  }, []);

  const signUp = useCallback(async (payload: RegisterInput) => {
    const name = payload.name.trim();
    if (!name) throw new Error('Enter your name.');
    validateEmail(payload.email);
    validatePassword(payload.password);
    validatePhoneNumber(payload.phoneNumber.trim());
    validateDateOfBirth(payload.dateOfBirth.trim());
    const response = await register({
      ...payload,
      name,
      email: payload.email.trim(),
      dateOfBirth: payload.dateOfBirth.trim(),
      phoneNumber: payload.phoneNumber.trim(),
      addressLine: payload.addressLine.trim(),
      pincode: payload.pincode.trim(),
      bloodGroup: payload.bloodGroup.trim().toUpperCase(),
    });
    setAccessToken(response.accessToken);
    setSession(response.user);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!accessToken) throw new Error('You are not logged in.');
    const response = await fetchProfile(accessToken);
    setSession(response.user);
  }, [accessToken]);

  const updateProfile = useCallback(
    async (payload: UpdateProfilePayload) => {
      if (!accessToken) throw new Error('You are not logged in.');
      const response = await patchProfile(accessToken, payload);
      setSession(response.user);
    },
    [accessToken],
  );

  const signOut = useCallback(() => {
    setAccessToken(null);
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({ session, signIn, signUp, refreshProfile, updateProfile, signOut }),
    [session, signIn, signUp, refreshProfile, updateProfile, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

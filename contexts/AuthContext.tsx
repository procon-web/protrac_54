import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getFirebaseAuth, getFirebaseDb, isFirebaseConfigured } from '@/config/firebase';
import { User, UserRole } from '@/types';
import { MOCK_USER } from '@/utils/mockData';

type AuthState = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  biometricEnabled: boolean;
  firebaseUser: FirebaseUser | null;
  isFirebaseEnabled: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, role: string) => Promise<void>;
  loginWithBiometric: () => Promise<void>;
  logout: () => Promise<void>;
  enableBiometric: () => Promise<void>;
  disableBiometric: () => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
};

export const [AuthProvider, useAuth] = createContextHook<AuthState>(() => {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const isFirebaseEnabled = isFirebaseConfigured();

  const loadUserProfile = useCallback(async (firebaseUser: FirebaseUser) => {
    try {
      console.log('Loading user profile for:', firebaseUser.uid);
      const db = getFirebaseDb();
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data() as Omit<User, 'id'>;
        console.log('User profile loaded from Firestore');
        return { ...userData, id: userDoc.id };
      } else {
        console.log('No user profile found, creating default profile');
        const defaultUser: User = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || 'User',
          email: firebaseUser.email || '',
          role: 'viewer',
          companyId: '',
          companyName: '',
          status: 'active',
          createdAt: new Date().toISOString(),
        };
        await setDoc(doc(db, 'users', firebaseUser.uid), defaultUser);
        return defaultUser;
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
      return null;
    }
  }, []);

  const checkAuth = useCallback(async () => {
    try {
      const biometric = await AsyncStorage.getItem('biometric_enabled');
      if (biometric === 'true') {
        setBiometricEnabled(true);
      }

      if (!isFirebaseEnabled) {
        console.log('Firebase not configured, using local auth');
        const storedUser = await AsyncStorage.getItem('user');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
        setIsLoading(false);
        return;
      }

      console.log('Firebase configured, setting up auth listener');
      const auth = getFirebaseAuth();
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        console.log('Auth state changed:', firebaseUser?.email);
        setFirebaseUser(firebaseUser);
        
        if (firebaseUser) {
          const userProfile = await loadUserProfile(firebaseUser);
          if (userProfile) {
            setUser(userProfile);
            await AsyncStorage.setItem('user', JSON.stringify(userProfile));
          }
        } else {
          setUser(null);
          await AsyncStorage.removeItem('user');
        }
        
        setIsLoading(false);
      });

      return unsubscribe;
    } catch (error) {
      console.error('Auth check error:', error);
      setIsLoading(false);
    }
  }, [isFirebaseEnabled, loadUserProfile]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      console.log('Attempting login for:', email);
      
      if (!isFirebaseEnabled) {
        console.log('Firebase not configured, using local auth');
        if (email === 'demo@protrac.com' && password === 'demo123') {
          await AsyncStorage.setItem('user', JSON.stringify(MOCK_USER));
          await AsyncStorage.setItem('credentials', JSON.stringify({ email, password }));
          setUser(MOCK_USER);
          return;
        } else if (email === 'superuser@demo.com' && password === '123456') {
          const superUser: User = {
            id: 'superuser-001',
            name: 'Super User',
            email: 'superuser@demo.com',
            role: 'superuser',
            companyId: 'admin-company',
            companyName: 'ProTrac Admin',
            status: 'active' as const,
            createdAt: new Date().toISOString(),
          };
          await AsyncStorage.setItem('user', JSON.stringify(superUser));
          await AsyncStorage.setItem('credentials', JSON.stringify({ email, password }));
          setUser(superUser);
          return;
        } else {
          throw new Error('Invalid credentials');
        }
      }

      console.log('Signing in with Firebase Auth');
      const auth = getFirebaseAuth();
      
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        console.log('Firebase sign in successful');
        
        await AsyncStorage.setItem('credentials', JSON.stringify({ email, password }));
        
        const userProfile = await loadUserProfile(userCredential.user);
        if (userProfile) {
          setUser(userProfile);
        }
      } catch (firebaseError: any) {
        console.warn('Firebase auth failed, checking local fallback:', firebaseError.code);
        
        if (firebaseError.code === 'auth/configuration-not-found' || 
            firebaseError.code === 'auth/operation-not-supported-in-this-environment' ||
            firebaseError.code === 'auth/user-not-found') {
          console.log('Firebase Auth not fully configured, using local fallback');
          
          if (email === 'demo@protrac.com' && password === 'demo123') {
            await AsyncStorage.setItem('user', JSON.stringify(MOCK_USER));
            await AsyncStorage.setItem('credentials', JSON.stringify({ email, password }));
            setUser(MOCK_USER);
            return;
          } else if (email === 'superuser@demo.com' && password === '123456') {
            const superUser: User = {
              id: 'superuser-001',
              name: 'Super User',
              email: 'superuser@demo.com',
              role: 'superuser',
              companyId: 'admin-company',
              companyName: 'ProTrac Admin',
              status: 'active' as const,
              createdAt: new Date().toISOString(),
            };
            await AsyncStorage.setItem('user', JSON.stringify(superUser));
            await AsyncStorage.setItem('credentials', JSON.stringify({ email, password }));
            setUser(superUser);
            return;
          }
        }
        
        throw firebaseError;
      }
    } catch (error: any) {
      console.error('Login error:', error);
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        throw new Error('Invalid email or password');
      } else if (error.code === 'auth/too-many-requests') {
        throw new Error('Too many failed attempts. Please try again later.');
      } else if (error.code === 'auth/network-request-failed') {
        throw new Error('Network error. Please check your connection.');
      } else if (error.code === 'auth/invalid-credential') {
        throw new Error('Invalid email or password');
      } else {
        throw new Error(error.message || 'Login failed');
      }
    }
  }, [isFirebaseEnabled, loadUserProfile]);

  const register = useCallback(async (email: string, password: string, name: string, role: string) => {
    try {
      if (!isFirebaseEnabled) {
        throw new Error('Firebase not configured. Cannot register new users.');
      }

      console.log('Registering new user:', email);
      const auth = getFirebaseAuth();
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      await updateProfile(userCredential.user, {
        displayName: name,
      });

      const newUser: User = {
        id: userCredential.user.uid,
        name,
        email,
        role: role as UserRole,
        companyId: '',
        companyName: '',
        status: 'active',
        createdAt: new Date().toISOString(),
      };

      const db = getFirebaseDb();
      await setDoc(doc(db, 'users', userCredential.user.uid), newUser);
      console.log('User profile created in Firestore');
      
      setUser(newUser);
      await AsyncStorage.setItem('user', JSON.stringify(newUser));
    } catch (error: any) {
      console.error('Registration error:', error);
      if (error.code === 'auth/email-already-in-use') {
        throw new Error('Email already in use');
      } else if (error.code === 'auth/weak-password') {
        throw new Error('Password is too weak');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Invalid email address');
      } else {
        throw new Error(error.message || 'Registration failed');
      }
    }
  }, [isFirebaseEnabled]);

  const loginWithBiometric = useCallback(async () => {
    if (Platform.OS === 'web') {
      throw new Error('Biometric authentication not available on web');
    }

    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      throw new Error('Biometric authentication not available');
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Authenticate to access ProTrac',
      fallbackLabel: 'Use password',
    });

    if (result.success) {
      const credentials = await AsyncStorage.getItem('credentials');
      if (credentials) {
        const { email, password } = JSON.parse(credentials);
        await login(email, password);
      } else {
        throw new Error('No stored credentials');
      }
    } else {
      throw new Error('Biometric authentication failed');
    }
  }, [login]);

  const logout = useCallback(async () => {
    try {
      console.log('Logging out');
      
      if (isFirebaseEnabled) {
        const auth = getFirebaseAuth();
        await signOut(auth);
        console.log('Firebase sign out successful');
      }
      
      await AsyncStorage.removeItem('user');
      setUser(null);
      setFirebaseUser(null);
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  }, [isFirebaseEnabled]);

  const enableBiometric = useCallback(async () => {
    if (Platform.OS === 'web') {
      throw new Error('Biometric authentication not available on web');
    }

    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      throw new Error('Biometric authentication not available on this device');
    }

    await AsyncStorage.setItem('biometric_enabled', 'true');
    setBiometricEnabled(true);
  }, []);

  const disableBiometric = useCallback(async () => {
    await AsyncStorage.setItem('biometric_enabled', 'false');
    setBiometricEnabled(false);
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    const credentials = await AsyncStorage.getItem('credentials');
    if (!credentials) {
      throw new Error('No stored credentials');
    }

    const { password } = JSON.parse(credentials);
    if (password !== currentPassword) {
      throw new Error('Current password is incorrect');
    }

    const newCredentials = { email: user?.email, password: newPassword };
    await AsyncStorage.setItem('credentials', JSON.stringify(newCredentials));
  }, [user]);

  return useMemo(() => ({
    user,
    firebaseUser,
    isLoading,
    isAuthenticated: !!user,
    biometricEnabled,
    isFirebaseEnabled,
    login,
    register,
    loginWithBiometric,
    logout,
    enableBiometric,
    disableBiometric,
    changePassword,
  }), [user, firebaseUser, isLoading, biometricEnabled, isFirebaseEnabled, login, register, loginWithBiometric, logout, enableBiometric, disableBiometric, changePassword]);
});

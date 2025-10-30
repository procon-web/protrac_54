import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { AppProvider, useApp } from '@/contexts/AppContext';
import { AnnouncementProvider } from '@/contexts/AnnouncementContext';
import { GroupProvider } from '@/contexts/GroupContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { RecentsProvider } from '@/contexts/RecentsContext';
import ErrorBoundary from '@/components/ErrorBoundary';
import { initializeFirebase } from '@/config/firebase';
import { Platform } from 'react-native';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
  },
});

function RootLayoutNav() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { selectedProject, projects } = useApp();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inProjectSelection = segments[0] === 'project-selection';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      if (user?.role === 'superuser' || projects.length > 1) {
        router.replace('/project-selection');
      } else if (projects.length === 1 && !selectedProject) {
        router.replace('/(tabs)');
      } else if (selectedProject) {
        router.replace('/(tabs)');
      } else {
        router.replace('/project-selection');
      }
    } else if (isAuthenticated && !inProjectSelection && !selectedProject && projects.length > 1) {
      router.replace('/project-selection');
    }
  }, [isAuthenticated, isLoading, segments, selectedProject, projects, user]);

  useEffect(() => {
    if (!isLoading) {
      SplashScreen.hideAsync();
    }
  }, [isLoading]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="project-selection" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

export default function RootLayout() {
  const [firebaseReady, setFirebaseReady] = useState(false);

  useEffect(() => {
    const initApp = async () => {
      try {
        console.log('Initializing app...');
        console.log('Platform:', Platform.OS);
        
        const firebaseResult = initializeFirebase();
        if (firebaseResult) {
          console.log('Firebase initialized successfully');
        } else {
          console.log('Firebase not configured, using local mode');
        }
        
        setFirebaseReady(true);
      } catch (error) {
        console.error('App initialization error:', error);
        setFirebaseReady(true);
      }
    };

    initApp();
  }, []);

  if (!firebaseReady) {
    return null;
  }

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <ThemeProvider>
            <AuthProvider>
              <AppProvider>
                <LanguageProvider>
                  <RecentsProvider>
                    <AnnouncementProvider>
                      <GroupProvider>
                        <RootLayoutNav />
                      </GroupProvider>
                    </AnnouncementProvider>
                  </RecentsProvider>
                </LanguageProvider>
              </AppProvider>
            </AuthProvider>
          </ThemeProvider>
        </GestureHandlerRootView>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

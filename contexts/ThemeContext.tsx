import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import Colors from '@/constants/colors';

type ThemeMode = 'light' | 'dark' | 'system';

type Theme = {
  primary: string;
  primaryVariant: string;
  secondary: string;
  success: string;
  warning: string;
  danger: string;
  error: string;
  info: string;
  background: string;
  surface: string;
  outline: string;
  border: string;
  text: string;
  textPrimary: string;
  textSecondary: string;
  onPrimary: string;
  primaryLight: string;
  muted: string;
};

const lightTheme: Theme = {
  primary: Colors.primary,
  primaryVariant: Colors.primaryVariant,
  secondary: Colors.secondary,
  success: Colors.success,
  warning: Colors.warning,
  danger: Colors.danger,
  error: Colors.error,
  info: Colors.info,
  background: Colors.background,
  surface: Colors.surface,
  outline: Colors.outline,
  border: Colors.border,
  text: Colors.text,
  textPrimary: Colors.textPrimary,
  textSecondary: Colors.textSecondary,
  onPrimary: Colors.onPrimary,
  primaryLight: Colors.primaryLight,
  muted: Colors.muted,
};

const darkTheme: Theme = {
  primary: '#3B82F6',
  primaryVariant: '#2563EB',
  secondary: '#06B6D4',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
  error: '#EF4444',
  info: '#0EA5E9',
  background: Colors.backgroundDark,
  surface: Colors.surfaceDark,
  outline: Colors.outlineDark,
  border: Colors.outlineDark,
  text: Colors.textPrimaryDark,
  textPrimary: Colors.textPrimaryDark,
  textSecondary: Colors.textSecondaryDark,
  onPrimary: '#FFFFFF',
  primaryLight: '#1E3A8A',
  muted: Colors.mutedDark,
};

type ThemeState = {
  theme: Theme;
  themeMode: ThemeMode;
  isDark: boolean;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  toggleTheme: () => Promise<void>;
};

export const [ThemeProvider, useTheme] = createContextHook<ThemeState>(() => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');

  const loadThemeMode = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('theme_mode');
      if (stored) {
        setThemeModeState(stored as ThemeMode);
      }
    } catch (error) {
      console.error('Load theme mode error:', error);
    }
  }, []);

  useEffect(() => {
    loadThemeMode();
  }, [loadThemeMode]);

  const isDark = useMemo(() => {
    if (themeMode === 'system') {
      return systemColorScheme === 'dark';
    }
    return themeMode === 'dark';
  }, [themeMode, systemColorScheme]);

  const theme = useMemo(() => {
    return isDark ? darkTheme : lightTheme;
  }, [isDark]);

  const setThemeMode = useCallback(async (mode: ThemeMode) => {
    try {
      await AsyncStorage.setItem('theme_mode', mode);
      setThemeModeState(mode);
      console.log('Theme mode set to:', mode);
    } catch (error) {
      console.error('Set theme mode error:', error);
    }
  }, []);

  const toggleTheme = useCallback(async () => {
    const newMode = isDark ? 'light' : 'dark';
    await setThemeMode(newMode);
  }, [isDark, setThemeMode]);

  return useMemo(() => ({
    theme,
    themeMode,
    isDark,
    setThemeMode,
    toggleTheme,
  }), [theme, themeMode, isDark, setThemeMode, toggleTheme]);
});

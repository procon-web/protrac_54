import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useState } from 'react';

type RecentItem = {
  id: string;
  type: 'project' | 'defect' | 'daily-report' | 'design-issue' | 'safety' | 'document' | 'punchlist' | 'todo';
  title: string;
  subtitle?: string;
  timestamp: string;
  projectId?: string;
  route?: string;
};

type FavoriteItem = {
  id: string;
  type: 'project' | 'module';
  title: string;
  route?: string;
  timestamp: string;
};

type RecentsState = {
  recentItems: RecentItem[];
  favoriteItems: FavoriteItem[];
  addRecent: (item: Omit<RecentItem, 'timestamp'>) => Promise<void>;
  clearRecents: () => Promise<void>;
  addFavorite: (item: Omit<FavoriteItem, 'timestamp'>) => Promise<void>;
  removeFavorite: (id: string) => Promise<void>;
  isFavorite: (id: string) => boolean;
  getRecentsByType: (type: RecentItem['type']) => RecentItem[];
};

const MAX_RECENTS = 50;
const MAX_FAVORITES = 20;

export const [RecentsProvider, useRecents] = createContextHook<RecentsState>(() => {
  const [recentItems, setRecentItems] = useState<RecentItem[]>([]);
  const [favoriteItems, setFavoriteItems] = useState<FavoriteItem[]>([]);

  const loadRecents = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('recent_items');
      if (stored) {
        setRecentItems(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Load recents error:', error);
    }
  }, []);

  const loadFavorites = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('favorite_items');
      if (stored) {
        setFavoriteItems(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Load favorites error:', error);
    }
  }, []);

  useEffect(() => {
    loadRecents();
    loadFavorites();
  }, [loadRecents, loadFavorites]);

  const addRecent = useCallback(async (item: Omit<RecentItem, 'timestamp'>) => {
    try {
      const newItem: RecentItem = {
        ...item,
        timestamp: new Date().toISOString(),
      };

      const filtered = recentItems.filter(r => r.id !== item.id);
      const updated = [newItem, ...filtered].slice(0, MAX_RECENTS);
      
      setRecentItems(updated);
      await AsyncStorage.setItem('recent_items', JSON.stringify(updated));
    } catch (error) {
      console.error('Add recent error:', error);
    }
  }, [recentItems]);

  const clearRecents = useCallback(async () => {
    try {
      setRecentItems([]);
      await AsyncStorage.setItem('recent_items', JSON.stringify([]));
    } catch (error) {
      console.error('Clear recents error:', error);
    }
  }, []);

  const addFavorite = useCallback(async (item: Omit<FavoriteItem, 'timestamp'>) => {
    try {
      const existing = favoriteItems.find(f => f.id === item.id);
      if (existing) return;

      const newItem: FavoriteItem = {
        ...item,
        timestamp: new Date().toISOString(),
      };

      const updated = [newItem, ...favoriteItems].slice(0, MAX_FAVORITES);
      setFavoriteItems(updated);
      await AsyncStorage.setItem('favorite_items', JSON.stringify(updated));
    } catch (error) {
      console.error('Add favorite error:', error);
    }
  }, [favoriteItems]);

  const removeFavorite = useCallback(async (id: string) => {
    try {
      const updated = favoriteItems.filter(f => f.id !== id);
      setFavoriteItems(updated);
      await AsyncStorage.setItem('favorite_items', JSON.stringify(updated));
    } catch (error) {
      console.error('Remove favorite error:', error);
    }
  }, [favoriteItems]);

  const isFavorite = useCallback((id: string) => {
    return favoriteItems.some(f => f.id === id);
  }, [favoriteItems]);

  const getRecentsByType = useCallback((type: RecentItem['type']) => {
    return recentItems.filter(r => r.type === type);
  }, [recentItems]);

  return useMemo(() => ({
    recentItems,
    favoriteItems,
    addRecent,
    clearRecents,
    addFavorite,
    removeFavorite,
    isFavorite,
    getRecentsByType,
  }), [recentItems, favoriteItems, addRecent, clearRecents, addFavorite, removeFavorite, isFavorite, getRecentsByType]);
});

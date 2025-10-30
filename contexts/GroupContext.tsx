import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CustomGroup } from '@/types';

type GroupState = {
  groups: CustomGroup[];
  isLoading: boolean;
  getGroupById: (groupId: string) => CustomGroup | undefined;
  createGroup: (group: Omit<CustomGroup, 'id' | 'createdAt' | 'modifiedAt'>) => Promise<void>;
  updateGroup: (id: string, updates: Partial<CustomGroup>) => Promise<void>;
  deleteGroup: (id: string) => Promise<void>;
};

export const [GroupProvider, useGroups] = createContextHook<GroupState>(() => {
  const [groups, setGroups] = useState<CustomGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadGroups = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('custom_groups');
      if (stored) {
        setGroups(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Load groups error:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  const saveGroups = useCallback(async (newGroups: CustomGroup[]) => {
    try {
      await AsyncStorage.setItem('custom_groups', JSON.stringify(newGroups));
      setGroups(newGroups);
      console.log('Groups saved successfully:', newGroups.length);
    } catch (error) {
      console.error('Save groups error:', error);
    }
  }, []);

  const getGroupById = useCallback((groupId: string) => {
    return groups.find(g => g.id === groupId);
  }, [groups]);

  const createGroup = useCallback(async (group: Omit<CustomGroup, 'id' | 'createdAt' | 'modifiedAt'>) => {
    const newGroup: CustomGroup = {
      ...group,
      id: `group_${Date.now()}_${Math.random()}`,
      createdAt: new Date().toISOString(),
    };

    const updated = [...groups, newGroup];
    await saveGroups(updated);
    console.log('Group created:', newGroup);
  }, [groups, saveGroups]);

  const updateGroup = useCallback(async (id: string, updates: Partial<CustomGroup>) => {
    const updated = groups.map(group =>
      group.id === id
        ? { 
            ...group, 
            ...updates, 
            modifiedAt: new Date().toISOString() 
          }
        : group
    );

    await saveGroups(updated);
    console.log('Group updated:', id);
  }, [groups, saveGroups]);

  const deleteGroup = useCallback(async (id: string) => {
    const updated = groups.filter(group => group.id !== id);
    await saveGroups(updated);
    console.log('Group deleted:', id);
  }, [groups, saveGroups]);

  return useMemo(() => ({
    groups,
    isLoading,
    getGroupById,
    createGroup,
    updateGroup,
    deleteGroup,
  }), [groups, isLoading, getGroupById, createGroup, updateGroup, deleteGroup]);
});

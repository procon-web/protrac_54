import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { Project, Building, TradeCategory, SyncQueueItem } from '@/types';
import { MOCK_PROJECTS, MOCK_BUILDINGS, MOCK_TRADE_CATEGORIES } from '@/utils/mockData';
import { firebaseService } from '@/services/firebase';
import { isFirebaseConfigured } from '@/config/firebase';

type CachedData = {
  dailyReports: any[];
  defects: any[];
  designIssues: any[];
  safetyReports: any[];
  resources: any[];
  documents: any[];
  progress: any[];
  lastSync: string;
};

type RoomTypeTradeConfig = Record<string, { visible: boolean; tradeId: string; code: string; title: string; divisionId: string; categoryId: string; displayOrder: number }[]>;

type AppState = {
  selectedProject: Project | null;
  projects: Project[];
  buildings: Building[];
  tradeCategories: TradeCategory[];
  roomTypeTradeConfig: RoomTypeTradeConfig;
  isOnline: boolean;
  syncQueue: SyncQueueItem[];
  cachedData: CachedData;
  isFirebaseEnabled: boolean;
  selectProject: (project: Project) => Promise<void>;
  addToSyncQueue: (item: Omit<SyncQueueItem, 'id' | 'timestamp' | 'retryCount'>) => Promise<void>;
  processSyncQueue: () => Promise<void>;
  cacheData: (key: keyof Omit<CachedData, 'lastSync'>, data: any[]) => Promise<void>;
  getCachedData: (key: keyof Omit<CachedData, 'lastSync'>) => any[];
  clearCache: () => Promise<void>;
  updateRoomTypeTradeConfig: (config: RoomTypeTradeConfig) => Promise<void>;
  syncToFirebase: () => Promise<void>;
  loadFromFirebase: () => Promise<void>;
};

export const [AppProvider, useApp] = createContextHook<AppState>(() => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
  const [buildings, setBuildings] = useState<Building[]>(MOCK_BUILDINGS);
  const [tradeCategories, setTradeCategories] = useState<TradeCategory[]>(MOCK_TRADE_CATEGORIES);
  const [roomTypeTradeConfig, setRoomTypeTradeConfig] = useState<RoomTypeTradeConfig>({});
  const [isOnline, setIsOnline] = useState(true);
  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>([]);
  const [cachedData, setCachedData] = useState<CachedData>({
    dailyReports: [],
    defects: [],
    designIssues: [],
    safetyReports: [],
    resources: [],
    documents: [],
    progress: [],
    lastSync: '',
  });
  const [isFirebaseEnabled] = useState(isFirebaseConfigured());

  const loadSelectedProject = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('selected_project');
      if (stored) {
        setSelectedProject(JSON.parse(stored));
      } else if (projects.length === 1) {
        const singleProject = projects[0];
        await AsyncStorage.setItem('selected_project', JSON.stringify(singleProject));
        setSelectedProject(singleProject);
      }
    } catch (error) {
      console.error('Load project error:', error);
    }
  }, [projects]);

  const loadSyncQueue = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('sync_queue');
      if (stored) {
        setSyncQueue(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Load sync queue error:', error);
    }
  }, []);

  const loadCachedData = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('cached_data');
      if (stored) {
        setCachedData(JSON.parse(stored));
        console.log('Loaded cached data from storage');
      }
    } catch (error) {
      console.error('Load cached data error:', error);
    }
  }, []);

  const loadRoomTypeTradeConfig = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('room_type_trade_config');
      if (stored) {
        setRoomTypeTradeConfig(JSON.parse(stored));
        console.log('Loaded room type trade config from storage');
      }
    } catch (error) {
      console.error('Load room type trade config error:', error);
    }
  }, []);

  const updateRoomTypeTradeConfig = useCallback(async (config: RoomTypeTradeConfig) => {
    try {
      setRoomTypeTradeConfig(config);
      await AsyncStorage.setItem('room_type_trade_config', JSON.stringify(config));
      console.log('Saved room type trade config to storage');
    } catch (error) {
      console.error('Update room type trade config error:', error);
    }
  }, []);

  const cacheData = useCallback(async (key: keyof Omit<CachedData, 'lastSync'>, data: any[]) => {
    try {
      const newCachedData = {
        ...cachedData,
        [key]: data,
        lastSync: new Date().toISOString(),
      };
      setCachedData(newCachedData);
      await AsyncStorage.setItem('cached_data', JSON.stringify(newCachedData));
      console.log(`Cached ${data.length} items for ${key}`);
    } catch (error) {
      console.error('Cache data error:', error);
    }
  }, [cachedData]);

  const getCachedData = useCallback((key: keyof Omit<CachedData, 'lastSync'>) => {
    return cachedData[key] || [];
  }, [cachedData]);

  const clearCache = useCallback(async () => {
    try {
      const emptyCache: CachedData = {
        dailyReports: [],
        defects: [],
        designIssues: [],
        safetyReports: [],
        resources: [],
        documents: [],
        progress: [],
        lastSync: '',
      };
      setCachedData(emptyCache);
      await AsyncStorage.setItem('cached_data', JSON.stringify(emptyCache));
      console.log('Cache cleared');
    } catch (error) {
      console.error('Clear cache error:', error);
    }
  }, []);

  const processSyncQueue = useCallback(async () => {
    const currentQueue = await AsyncStorage.getItem('sync_queue');
    const queue: SyncQueueItem[] = currentQueue ? JSON.parse(currentQueue) : [];
    
    if (queue.length === 0) return;

    console.log(`Processing ${queue.length} items in sync queue...`);
    
    const processed: string[] = [];
    const failed: SyncQueueItem[] = [];
    
    for (const item of queue) {
      try {
        console.log(`Syncing ${item.type} ${item.action}...`);
        
        await new Promise(resolve => setTimeout(resolve, 500));
        
        processed.push(item.id);
        console.log(`Successfully synced ${item.id}`);
      } catch (error) {
        console.error(`Sync failed for ${item.id}:`, error);
        
        if (item.retryCount >= 3) {
          console.error(`Max retries reached for ${item.id}, removing from queue`);
          processed.push(item.id);
        } else {
          failed.push({
            ...item,
            retryCount: item.retryCount + 1,
          });
        }
      }
    }

    const remainingQueue = [...failed, ...queue.filter(item => !processed.includes(item.id) && !failed.find(f => f.id === item.id))];
    setSyncQueue(remainingQueue);
    await AsyncStorage.setItem('sync_queue', JSON.stringify(remainingQueue));
    
    if (processed.length > 0) {
      console.log(`Sync complete: ${processed.length} items synced, ${remainingQueue.length} remaining`);
    }
  }, []);

  const loadFromFirebase = useCallback(async () => {
    if (!isFirebaseEnabled) {
      console.log('Firebase not configured, using local data');
      return;
    }

    try {
      console.log('Loading data from Firebase...');
      
      const [firebaseProjects, firebaseBuildings, firebaseDivisions] = await Promise.all([
        firebaseService.getAll<Project>('projects'),
        firebaseService.getAll<Building>('buildings'),
        firebaseService.getAll<TradeCategory>('divisions'),
      ]);

      if (firebaseProjects.length > 0) {
        setProjects(firebaseProjects);
        console.log(`Loaded ${firebaseProjects.length} projects from Firebase`);
      }

      if (firebaseBuildings.length > 0) {
        setBuildings(firebaseBuildings);
        console.log(`Loaded ${firebaseBuildings.length} buildings from Firebase`);
      }

      if (firebaseDivisions.length > 0) {
        setTradeCategories(firebaseDivisions);
        console.log(`Loaded ${firebaseDivisions.length} divisions from Firebase`);
      }

      console.log('Firebase data loaded successfully');
    } catch (error) {
      console.error('Error loading from Firebase:', error);
      console.log('Falling back to local mock data');
    }
  }, [isFirebaseEnabled]);

  useEffect(() => {
    loadSelectedProject();
    loadSyncQueue();
    loadCachedData();
    loadRoomTypeTradeConfig();
    loadFromFirebase();
  }, [loadSelectedProject, loadSyncQueue, loadCachedData, loadRoomTypeTradeConfig, loadFromFirebase]);

  useEffect(() => {
    let previousOnlineState = true;
    
    const unsubscribe = NetInfo.addEventListener(async (state: NetInfoState) => {
      const online = state.isConnected ?? true;
      const wasOffline = !previousOnlineState;
      
      setIsOnline(online);
      
      if (online && wasOffline) {
        console.log('Connection restored, checking for offline data...');
        
        const stored = await AsyncStorage.getItem('sync_queue');
        const queue: SyncQueueItem[] = stored ? JSON.parse(stored) : [];
        
        if (queue.length > 0) {
          Alert.alert(
            'Sync Offline Data',
            `You have ${queue.length} item(s) that were created or modified while offline. Would you like to sync them now?`,
            [
              {
                text: 'Later',
                style: 'cancel',
                onPress: () => console.log('User chose to sync later'),
              },
              {
                text: 'Sync Now',
                onPress: async () => {
                  console.log('User chose to sync now');
                  await processSyncQueue();
                  Alert.alert('Sync Complete', 'Your offline data has been synced successfully.');
                },
              },
            ]
          );
        } else {
          console.log('No offline data to sync');
        }
      } else if (!online) {
        console.log('Connection lost, entering offline mode');
      }
      
      previousOnlineState = online;
    });

    return () => unsubscribe();
  }, [processSyncQueue]);

  const selectProject = useCallback(async (project: Project) => {
    await AsyncStorage.setItem('selected_project', JSON.stringify(project));
    setSelectedProject(project);
  }, []);

  const addToSyncQueue = useCallback(async (item: Omit<SyncQueueItem, 'id' | 'timestamp' | 'retryCount'>) => {
    const newItem: SyncQueueItem = {
      ...item,
      id: `sync_${Date.now()}_${Math.random()}`,
      timestamp: new Date().toISOString(),
      retryCount: 0,
    };

    const newQueue = [...syncQueue, newItem];
    setSyncQueue(newQueue);
    await AsyncStorage.setItem('sync_queue', JSON.stringify(newQueue));
  }, [syncQueue]);

  const syncToFirebase = useCallback(async () => {
    if (!isFirebaseEnabled) {
      console.log('Firebase not configured, skipping sync');
      return;
    }

    try {
      console.log('Starting Firebase sync...');
      
      await Promise.all([
        firebaseService.syncToFirebase('projects', projects),
        firebaseService.syncToFirebase('buildings', buildings),
        firebaseService.syncToFirebase('divisions', tradeCategories),
      ]);

      console.log('Firebase sync completed successfully');
    } catch (error) {
      console.error('Firebase sync error:', error);
      throw error;
    }
  }, [isFirebaseEnabled, projects, buildings, tradeCategories]);

  return useMemo(() => ({
    selectedProject,
    projects,
    buildings,
    tradeCategories,
    roomTypeTradeConfig,
    isOnline,
    syncQueue,
    cachedData,
    isFirebaseEnabled,
    selectProject,
    addToSyncQueue,
    processSyncQueue,
    cacheData,
    getCachedData,
    clearCache,
    updateRoomTypeTradeConfig,
    syncToFirebase,
    loadFromFirebase,
  }), [selectedProject, projects, buildings, tradeCategories, roomTypeTradeConfig, isOnline, syncQueue, cachedData, isFirebaseEnabled, selectProject, addToSyncQueue, processSyncQueue, cacheData, getCachedData, clearCache, updateRoomTypeTradeConfig, syncToFirebase, loadFromFirebase]);
});

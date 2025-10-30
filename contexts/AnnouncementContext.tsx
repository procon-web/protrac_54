import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Announcement, AnnouncementSettings, User } from '@/types';
import { MOCK_ANNOUNCEMENTS } from '@/utils/mockData';

type AnnouncementState = {
  announcements: Announcement[];
  unreadCount: number;
  settings: AnnouncementSettings;
  activePopupAnnouncement: Announcement | null;
  isLoading: boolean;
  getAnnouncementsForUser: (userId: string, projectId?: string) => Announcement[];
  getUnreadAnnouncements: (userId: string) => Announcement[];
  markAsRead: (announcementId: string, userId: string) => Promise<void>;
  createAnnouncement: (announcement: Omit<Announcement, 'id' | 'createdAt' | 'syncStatus' | 'readReceipts'>) => Promise<void>;
  updateAnnouncement: (id: string, updates: Partial<Announcement>) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  submitPollVote: (announcementId: string, optionId: string, userId: string) => Promise<void>;
  submitFormResponse: (announcementId: string, userId: string, userName: string, responses: Record<string, any>) => Promise<void>;
  updateSettings: (settings: AnnouncementSettings) => Promise<void>;
  getUserPermissions: (user: User) => { canCreate: boolean; canSendToAllProjects: boolean; allowedProjectIds: string[] };
  setActivePopupAnnouncement: (announcement: Announcement | null) => void;
  dismissPopup: () => void;
};

export const [AnnouncementProvider, useAnnouncements] = createContextHook<AnnouncementState>(() => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [settings, setSettings] = useState<AnnouncementSettings>({
    enabled: true,
    permissions: [],
  });
  const [activePopupAnnouncement, setActivePopupAnnouncement] = useState<Announcement | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadAnnouncements = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('announcements');
      if (stored) {
        setAnnouncements(JSON.parse(stored));
      } else {
        setAnnouncements(MOCK_ANNOUNCEMENTS);
        await AsyncStorage.setItem('announcements', JSON.stringify(MOCK_ANNOUNCEMENTS));
      }
    } catch (error) {
      console.error('Load announcements error:', error);
      setAnnouncements(MOCK_ANNOUNCEMENTS);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('announcement_settings');
      if (stored) {
        setSettings(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Load announcement settings error:', error);
    }
  }, []);

  useEffect(() => {
    loadAnnouncements();
    loadSettings();
  }, [loadAnnouncements, loadSettings]);

  const saveAnnouncements = useCallback(async (newAnnouncements: Announcement[]) => {
    try {
      await AsyncStorage.setItem('announcements', JSON.stringify(newAnnouncements));
      setAnnouncements(newAnnouncements);
    } catch (error) {
      console.error('Save announcements error:', error);
    }
  }, []);

  const getAnnouncementsForUser = useCallback((userId: string, projectId?: string) => {
    return announcements.filter(announcement => {
      if (projectId && !announcement.projectIds.includes(projectId)) {
        return false;
      }
      
      return announcement.recipients.some(recipient => {
        if (recipient.type === 'all') return true;
        if (recipient.type === 'user' && recipient.id === userId) return true;
        if (recipient.type === 'project' && projectId && recipient.id === projectId) return true;
        return false;
      });
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [announcements]);

  const getUnreadAnnouncements = useCallback((userId: string) => {
    return announcements.filter(announcement => {
      const hasRead = announcement.readReceipts.some(receipt => receipt.userId === userId);
      return !hasRead;
    });
  }, [announcements]);

  const unreadCount = useMemo(() => {
    return announcements.filter(announcement => 
      announcement.readReceipts.length === 0
    ).length;
  }, [announcements]);

  const markAsRead = useCallback(async (announcementId: string, userId: string) => {
    const updated = announcements.map(announcement => {
      if (announcement.id === announcementId) {
        const alreadyRead = announcement.readReceipts.some(receipt => receipt.userId === userId);
        if (!alreadyRead) {
          return {
            ...announcement,
            readReceipts: [
              ...announcement.readReceipts,
              {
                userId,
                userName: 'Current User',
                readAt: new Date().toISOString(),
              },
            ],
          };
        }
      }
      return announcement;
    });

    await saveAnnouncements(updated);
  }, [announcements, saveAnnouncements]);

  const createAnnouncement = useCallback(async (announcement: Omit<Announcement, 'id' | 'createdAt' | 'syncStatus' | 'readReceipts'>) => {
    const newAnnouncement: Announcement = {
      ...announcement,
      id: `ann_${Date.now()}_${Math.random()}`,
      createdAt: new Date().toISOString(),
      syncStatus: 'pending',
      readReceipts: [],
    };

    const updated = [newAnnouncement, ...announcements];
    await saveAnnouncements(updated);

    setActivePopupAnnouncement(newAnnouncement);
  }, [announcements, saveAnnouncements]);

  const updateAnnouncement = useCallback(async (id: string, updates: Partial<Announcement>) => {
    const updated = announcements.map(announcement =>
      announcement.id === id
        ? { ...announcement, ...updates, modifiedAt: new Date().toISOString() }
        : announcement
    );

    await saveAnnouncements(updated);
  }, [announcements, saveAnnouncements]);

  const deleteAnnouncement = useCallback(async (id: string) => {
    const updated = announcements.filter(announcement => announcement.id !== id);
    await saveAnnouncements(updated);
  }, [announcements, saveAnnouncements]);

  const submitPollVote = useCallback(async (announcementId: string, optionId: string, userId: string) => {
    const updated = announcements.map(announcement => {
      if (announcement.id === announcementId && announcement.poll) {
        const updatedOptions = announcement.poll.options.map(option => {
          if (option.id === optionId) {
            const hasVoted = option.votes.includes(userId);
            if (hasVoted) {
              return option;
            }
            return {
              ...option,
              votes: [...option.votes, userId],
            };
          }
          if (!announcement.poll!.multipleChoice) {
            return {
              ...option,
              votes: option.votes.filter(id => id !== userId),
            };
          }
          return option;
        });

        return {
          ...announcement,
          poll: {
            ...announcement.poll,
            options: updatedOptions,
          },
        };
      }
      return announcement;
    });

    await saveAnnouncements(updated);
  }, [announcements, saveAnnouncements]);

  const submitFormResponse = useCallback(async (
    announcementId: string,
    userId: string,
    userName: string,
    responses: Record<string, any>
  ) => {
    const updated = announcements.map(announcement => {
      if (announcement.id === announcementId && announcement.form) {
        const existingResponseIndex = announcement.form.responses.findIndex(
          r => r.userId === userId
        );

        const newResponse = {
          userId,
          userName,
          responses,
          submittedAt: new Date().toISOString(),
        };

        const updatedResponses = existingResponseIndex >= 0
          ? announcement.form.responses.map((r, i) =>
              i === existingResponseIndex ? newResponse : r
            )
          : [...announcement.form.responses, newResponse];

        return {
          ...announcement,
          form: {
            ...announcement.form,
            responses: updatedResponses,
          },
        };
      }
      return announcement;
    });

    await saveAnnouncements(updated);
  }, [announcements, saveAnnouncements]);

  const updateSettings = useCallback(async (newSettings: AnnouncementSettings) => {
    try {
      await AsyncStorage.setItem('announcement_settings', JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Update announcement settings error:', error);
    }
  }, []);

  const getUserPermissions = useCallback((user: User) => {
    if (!settings.enabled) {
      return { canCreate: false, canSendToAllProjects: false, allowedProjectIds: [] };
    }

    if (user.role === 'superuser') {
      return { canCreate: true, canSendToAllProjects: true, allowedProjectIds: [] };
    }

    const userPermission = settings.permissions.find(p => p.userId === user.id);
    
    if (!userPermission) {
      if (user.role === 'admin') {
        return { canCreate: true, canSendToAllProjects: false, allowedProjectIds: [] };
      }
      return { canCreate: false, canSendToAllProjects: false, allowedProjectIds: [] };
    }

    return {
      canCreate: userPermission.canCreateAnnouncements,
      canSendToAllProjects: userPermission.canSendToAllProjects,
      allowedProjectIds: userPermission.allowedProjectIds,
    };
  }, [settings]);

  const dismissPopup = useCallback(() => {
    setActivePopupAnnouncement(null);
  }, []);

  return useMemo(() => ({
    announcements,
    unreadCount,
    settings,
    activePopupAnnouncement,
    isLoading,
    getAnnouncementsForUser,
    getUnreadAnnouncements,
    markAsRead,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    submitPollVote,
    submitFormResponse,
    updateSettings,
    getUserPermissions,
    setActivePopupAnnouncement,
    dismissPopup,
  }), [
    announcements,
    unreadCount,
    settings,
    activePopupAnnouncement,
    isLoading,
    getAnnouncementsForUser,
    getUnreadAnnouncements,
    markAsRead,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    submitPollVote,
    submitFormResponse,
    updateSettings,
    getUserPermissions,
    dismissPopup,
  ]);
});

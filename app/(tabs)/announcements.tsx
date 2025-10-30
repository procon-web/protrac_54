import { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Platform, TextInput } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Bell, Plus, Search, AlertCircle, CheckCircle2, Clock } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useAnnouncements } from '@/contexts/AnnouncementContext';
import { useApp } from '@/contexts/AppContext';
import { useLanguage } from '@/contexts/LanguageContext';
import ColorsImport from '@/constants/colors';

const Colors = {
  ...ColorsImport,
  text: ColorsImport.textPrimary,
  border: ColorsImport.outline,
};
import Spacing from '@/constants/spacing';
import Header from '@/components/Header';
import { Announcement } from '@/types';
import { formatDistanceToNow } from 'date-fns';

export default function AnnouncementsScreen() {
  const { user } = useAuth();
  const { selectedProject } = useApp();
  const { t } = useLanguage();
  const {
    announcements: allAnnouncements,
    getAnnouncementsForUser,
    getUserPermissions,
    settings,
    setActivePopupAnnouncement,
  } = useAnnouncements();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState<'all' | 'normal' | 'important' | 'urgent'>('all');
  const [filterType, setFilterType] = useState<'all' | 'received' | 'sent'>('all');

  const permissions = useMemo(() => {
    if (!user) return { canCreate: false, canSendToAllProjects: false, allowedProjectIds: [] };
    return getUserPermissions(user);
  }, [user, getUserPermissions]);

  const announcements = useMemo(() => {
    if (!user) return [];
    
    let filteredList = allAnnouncements;
    
    if (filterType === 'received') {
      filteredList = getAnnouncementsForUser(user.id, selectedProject?.id);
    } else if (filterType === 'sent') {
      filteredList = allAnnouncements.filter(ann => ann.createdBy === user.id);
    } else {
      const received = getAnnouncementsForUser(user.id, selectedProject?.id);
      const sent = allAnnouncements.filter(ann => ann.createdBy === user.id);
      const combined = [...received, ...sent];
      const uniqueIds = new Set<string>();
      filteredList = combined.filter(ann => {
        if (uniqueIds.has(ann.id)) return false;
        uniqueIds.add(ann.id);
        return true;
      });
    }
    
    return filteredList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [user, selectedProject, allAnnouncements, getAnnouncementsForUser, filterType]);

  const filteredAnnouncements = useMemo(() => {
    return announcements.filter(ann => {
      const matchesSearch = searchQuery === '' || 
        ann.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ann.message.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesPriority = filterPriority === 'all' || ann.priority === filterPriority;

      return matchesSearch && matchesPriority;
    });
  }, [announcements, searchQuery, filterPriority]);

  const handleAnnouncementPress = (announcement: Announcement) => {
    setActivePopupAnnouncement(announcement);
  };

  const handleCreateAnnouncement = () => {
    router.push('/announcement-compose' as any);
  };

  const renderPriorityBadge = (priority: Announcement['priority']) => {
    const config = {
      urgent: { color: '#DC2626', icon: AlertCircle, label: t.announcements.urgent },
      important: { color: '#F59E0B', icon: Clock, label: t.announcements.important },
      normal: { color: Colors.primary, icon: CheckCircle2, label: t.announcements.normal },
    };

    const { color, icon: Icon, label } = config[priority];

    return (
      <View style={[styles.priorityBadge, { backgroundColor: color + '15' }]}>
        <Icon size={12} color={color} />
        <Text style={[styles.priorityText, { color }]}>{label}</Text>
      </View>
    );
  };

  const renderAnnouncementItem = ({ item }: { item: Announcement }) => {
    const isRead = user ? item.readReceipts.some(r => r.userId === user.id) : false;
    const hasResponse = item.responseSettings.mandatoryResponse;
    const userResponded = user && item.form 
      ? item.form.responses.some(r => r.userId === user.id)
      : false;
    const needsAction = hasResponse && !userResponded;
    const isSentByMe = user ? item.createdBy === user.id : false;

    return (
      <TouchableOpacity
        style={[styles.announcementCard, !isRead && styles.unreadCard]}
        onPress={() => handleAnnouncementPress(item)}
      >
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            {renderPriorityBadge(item.priority)}
            {!isRead && !isSentByMe && <View style={styles.unreadDot} />}
            {isSentByMe && (
              <View style={styles.sentBadge}>
                <Text style={styles.sentBadgeText}>{t.announcements.sent}</Text>
              </View>
            )}
          </View>
          <Text style={styles.timestamp}>
            {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
          </Text>
        </View>

        <Text style={[styles.subject, !isRead && styles.unreadText]} numberOfLines={1}>
          {item.subject}
        </Text>

        <Text style={styles.message} numberOfLines={2}>
          {item.message}
        </Text>

        <View style={styles.cardFooter}>
          <View style={styles.metadata}>
            <Text style={styles.metadataText}>
              From: {item.createdByName}
            </Text>
            {item.poll && (
              <View style={styles.tag}>
                <Text style={styles.tagText}>Poll</Text>
              </View>
            )}
            {item.form && (
              <View style={styles.tag}>
                <Text style={styles.tagText}>Form</Text>
              </View>
            )}
            {item.attachments.length > 0 && (
              <View style={styles.tag}>
                <Text style={styles.tagText}>{item.attachments.length} {t.common.attachments}</Text>
              </View>
            )}
          </View>
          {needsAction && (
            <View style={styles.actionRequired}>
              <AlertCircle size={14} color="#DC2626" />
              <Text style={styles.actionRequiredText}>{t.common.required}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (!settings.enabled) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <Header title={t.announcements.title} showBack />
        <View style={styles.disabledContainer}>
          <Bell size={64} color={Colors.textSecondary} />
          <Text style={styles.disabledTitle}>{t.announcements.title} Disabled</Text>
          <Text style={styles.disabledText}>
            The announcements module is currently disabled. Contact your administrator to enable it.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Header title={t.announcements.title} showBack />

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Search size={20} color={Colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder={t.announcements.searchAnnouncements}
            placeholderTextColor={Colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <View style={styles.filtersWrapper}>
        <View style={styles.filterContainer}>
          {(['all', 'received', 'sent'] as const).map(type => {
            const labels = {
              all: t.announcements.all,
              received: t.announcements.received,
              sent: t.announcements.sent,
            };
            return (
              <TouchableOpacity
                key={type}
                style={[
                  styles.filterChip,
                  filterType === type && styles.filterChipActive,
                ]}
                onPress={() => setFilterType(type)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    filterType === type && styles.filterChipTextActive,
                  ]}
                >
                  {labels[type]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        
        <View style={styles.filterContainer}>
          {(['all', 'urgent', 'important', 'normal'] as const).map(priority => {
            const labels = {
              all: t.announcements.all,
              urgent: t.announcements.urgent,
              important: t.announcements.important,
              normal: t.announcements.normal,
            };
            return (
              <TouchableOpacity
                key={priority}
                style={[
                  styles.filterChip,
                  filterPriority === priority && styles.filterChipActive,
                ]}
                onPress={() => setFilterPriority(priority)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    filterPriority === priority && styles.filterChipTextActive,
                  ]}
                >
                  {labels[priority]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {filteredAnnouncements.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Bell size={64} color={Colors.textSecondary} />
          <Text style={styles.emptyTitle}>{t.announcements.title}</Text>
          <Text style={styles.emptyText}>
            {searchQuery || filterPriority !== 'all'
              ? t.common.noResults
              : `You have no ${t.announcements.title.toLowerCase()} at this time.`}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredAnnouncements}
          renderItem={renderAnnouncementItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {permissions.canCreate && (
        <TouchableOpacity
          style={styles.fab}
          onPress={handleCreateAnnouncement}
        >
          <Plus size={24} color="#FFFFFF" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  disabledContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  disabledTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: Colors.text,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  disabledText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  searchContainer: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
    padding: 0,
  },
  filtersWrapper: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 20,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  announcementCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  unreadCard: {
    backgroundColor: '#F0F9FF',
    borderColor: Colors.primary,
    borderWidth: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600' as const,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  timestamp: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  subject: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  unreadText: {
    fontWeight: '700' as const,
  },
  message: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    flex: 1,
    flexWrap: 'wrap',
  },
  metadataText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  tag: {
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  actionRequired: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 6,
  },
  actionRequiredText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#DC2626',
  },
  sentBadge: {
    backgroundColor: Colors.primary + '15',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 8,
  },
  sentBadgeText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: Colors.text,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  fab: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
});

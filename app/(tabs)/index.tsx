import { ScrollView, StyleSheet, Text, View, TouchableOpacity, Platform, Modal } from 'react-native';
import { BarChart3, AlertTriangle, FileText, CheckSquare, Bell, Clock, TrendingUp, AlertCircle, Beaker, Shield, Calendar, Users, FileStack, Settings, UserCog, Building2, X, ListChecks, Layers } from 'lucide-react-native';
import Card from '@/components/Card';
import Header from '@/components/Header';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import { useApp } from '@/contexts/AppContext';
import { MOCK_PROJECTS } from '@/utils/mockData';
import { useAuth } from '@/contexts/AuthContext';
import { useAnnouncements } from '@/contexts/AnnouncementContext';
import { useRouter } from 'expo-router';
import { useLanguage } from '@/contexts/LanguageContext';
import AnnouncementPopup from '@/components/AnnouncementPopup';
import AnnouncementDetailModal from '@/components/AnnouncementDetailModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { Todo } from '@/types';
import { formatDistanceToNow } from 'date-fns';

export default function DashboardScreen() {
  const { user } = useAuth();
  const { selectedProject, syncQueue, selectProject } = useApp();
  const { activePopupAnnouncement, dismissPopup, settings: announcementSettings, getAnnouncementsForUser } = useAnnouncements();
  const router = useRouter();
  const { t } = useLanguage();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [dailyReportsCount, setDailyReportsCount] = useState(0);
  const [showProjectSwitcher, setShowProjectSwitcher] = useState(false);

  const loadDashboardData = useCallback(async () => {
    try {
      const storedTodos = await AsyncStorage.getItem('todos');
      if (storedTodos) {
        const parsedTodos: Todo[] = JSON.parse(storedTodos);
        const projectTodos = parsedTodos.filter(t => t.projectId === selectedProject?.id);
        setTodos(projectTodos);
      }

      const storedReports = await AsyncStorage.getItem('daily_reports');
      if (storedReports) {
        const parsedReports = JSON.parse(storedReports);
        const projectReports = parsedReports.filter((r: any) => r.projectId === selectedProject?.id);
        setDailyReportsCount(projectReports.length);
      }
    } catch (error) {
      console.error('Load dashboard data error:', error);
    }
  }, [selectedProject]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const recentAnnouncements = useMemo(() => {
    if (!user || !selectedProject) return [];
    const userAnnouncements = getAnnouncementsForUser(user.id, selectedProject.id);
    return userAnnouncements.slice(0, 3);
  }, [user, selectedProject, getAnnouncementsForUser]);

  const unreadAnnouncementsCount = useMemo(() => {
    if (!user) return 0;
    return recentAnnouncements.filter(ann => !ann.readReceipts.some(r => r.userId === user.id)).length;
  }, [recentAnnouncements, user]);

  const openTodos = useMemo(() => {
    return todos.filter(t => t.status === 'open');
  }, [todos]);

  const overdueTodos = useMemo(() => {
    return openTodos.filter(t => {
      if (!t.requiredCompletionDate) return false;
      return new Date(t.requiredCompletionDate) < new Date();
    });
  }, [openTodos]);

  const pendingSyncItems = useMemo(() => {
    return syncQueue.length;
  }, [syncQueue]);

  const statsCards = [
    {
      id: 'announcements',
      title: t.navigation.announcements,
      count: recentAnnouncements.length,
      unread: unreadAnnouncementsCount,
      icon: Bell,
      color: '#8B5CF6',
      onPress: () => router.push('/(tabs)/announcements'),
      visible: announcementSettings.enabled,
    },
    {
      id: 'todos',
      title: t.dashboard.openTodos,
      count: openTodos.length,
      overdue: overdueTodos.length,
      icon: CheckSquare,
      color: '#10B981',
      onPress: () => router.push('/(tabs)/todos'),
      visible: true,
    },
    {
      id: 'reports',
      title: t.navigation.dailyReports,
      count: dailyReportsCount,
      icon: FileText,
      color: Colors.secondary,
      onPress: () => router.push('/(tabs)/daily-reports'),
      visible: true,
    },
    {
      id: 'sync',
      title: t.dashboard.pendingSync,
      count: pendingSyncItems,
      icon: AlertCircle,
      color: '#F59E0B',
      onPress: () => {},
      visible: pendingSyncItems > 0,
    },
  ];

  const modules = [
    {
      id: 'announcements',
      title: t.navigation.announcements,
      description: 'Company-wide communications',
      icon: Bell,
      color: '#8B5CF6',
      onPress: () => router.push('/(tabs)/announcements'),
      visible: announcementSettings.enabled as boolean | undefined,
    },
    {
      id: 'todos',
      title: t.navigation.todos,
      description: 'Task assignments and tracking',
      icon: CheckSquare,
      color: '#10B981',
      onPress: () => router.push('/(tabs)/todos'),
    },
    {
      id: 'progress',
      title: t.navigation.progress,
      description: 'Update and view construction progress',
      icon: BarChart3,
      color: Colors.primary,
      onPress: () => router.push('/(tabs)/progress'),
    },
    {
      id: 'reports',
      title: t.navigation.dailyReports,
      description: 'Daily site reports and logs',
      icon: FileText,
      color: Colors.secondary,
      onPress: () => router.push('/(tabs)/daily-reports'),
    },
    {
      id: 'defects',
      title: t.navigation.defects,
      description: 'Log and resolve site defects',
      icon: AlertTriangle,
      color: Colors.danger,
      onPress: () => router.push('/(tabs)/defects'),
    },
    {
      id: 'punchlists',
      title: 'Punch List',
      description: 'Track completion and sign-offs',
      icon: ListChecks,
      color: '#10B981',
      onPress: () => router.push('/(tabs)/punchlists'),
    },
    {
      id: 'design-issues',
      title: t.navigation.designIssues,
      description: 'Track design changes and RFIs',
      icon: Beaker,
      color: Colors.warning,
      onPress: () => router.push('/(tabs)/design-issues'),
    },
    {
      id: 'safety',
      title: t.navigation.safety,
      description: 'Safety incidents and observations',
      icon: Shield,
      color: '#F59E0B',
      onPress: () => router.push('/(tabs)/safety'),
    },
    {
      id: 'schedule',
      title: t.navigation.schedule,
      description: 'Gantt chart with AI analysis',
      icon: Calendar,
      color: '#8B5CF6',
      onPress: () => router.push('/schedule'),
    },
    {
      id: 'resources',
      title: t.navigation.resources,
      description: 'Labor and equipment tracking',
      icon: Users,
      color: '#10B981',
      onPress: () => router.push('/(tabs)/resources'),
    },
    {
      id: 'documents',
      title: t.navigation.documents,
      description: 'File versioning and management',
      icon: FileStack,
      color: '#6366F1',
      onPress: () => router.push('/(tabs)/documents'),
    },
    {
      id: 'plans',
      title: 'Plans',
      description: 'PDF plans with markups and comparison',
      icon: Layers,
      color: '#06B6D4',
      onPress: () => router.push('/(tabs)/plans'),
    },
    {
      id: 'reporting',
      title: t.navigation.reporting,
      description: 'Analytics and summary reports',
      icon: TrendingUp,
      color: Colors.info,
      onPress: () => router.push('/(tabs)/reporting'),
    },
  ];

  const settingsModule = {
    id: 'settings',
    title: t.navigation.settings,
    description: 'User management and app configuration',
    icon: Settings,
    color: '#6B7280',
    onPress: () => router.push('/(tabs)/settings'),
  };

  const superuserModule = {
    id: 'superuser-tools',
    title: t.navigation.superuserTools,
    description: 'Database editor and role management',
    icon: UserCog,
    color: '#8B5CF6',
    onPress: () => router.push('/superuser-tools'),
  };

  const displayModules = (user?.role === 'superuser' 
    ? [...modules, settingsModule, superuserModule] 
    : [...modules, settingsModule]).filter(m => !('visible' in m) || m.visible !== false);

  return (
    <View style={styles.container}>
      <Header 
        title={selectedProject?.name || 'ProTrac'}
      />
      
      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>{t.dashboard.welcome}, {user?.name}</Text>
          <Text style={styles.projectText}>{selectedProject?.name || 'No project selected'}</Text>
        </View>

        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>{t.dashboard.todaySummary}</Text>
          <View style={styles.statsGrid}>
            {statsCards.filter(s => s.visible !== false).map((stat) => {
              const Icon = stat.icon;
              return (
                <TouchableOpacity
                  key={stat.id}
                  style={styles.statCard}
                  onPress={stat.onPress}
                  testID={`stat-${stat.id}`}
                >
                  <View style={[styles.statIconContainer, { backgroundColor: `${stat.color}15` }]}>
                    <Icon size={24} color={stat.color} />
                  </View>
                  <View style={styles.statContent}>
                    <Text style={styles.statCount}>{stat.count}</Text>
                    <Text style={styles.statTitle}>{stat.title}</Text>
                    {stat.unread !== undefined && stat.unread > 0 && (
                      <Text style={styles.statSubtext}>{stat.unread} {t.dashboard.unread}</Text>
                    )}
                    {stat.overdue !== undefined && stat.overdue > 0 && (
                      <Text style={[styles.statSubtext, styles.overdueText]}>{stat.overdue} {t.dashboard.overdue}</Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {announcementSettings.enabled && recentAnnouncements.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t.dashboard.recentAnnouncements}</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/announcements')}>
                <Text style={styles.viewAllText}>{t.common.viewAll}</Text>
              </TouchableOpacity>
            </View>
            {recentAnnouncements.map((announcement) => {
              const isRead = user ? announcement.readReceipts.some(r => r.userId === user.id) : false;
              return (
                <TouchableOpacity
                  key={announcement.id}
                  style={[styles.listItem, !isRead && styles.unreadItem]}
                  onPress={() => router.push('/(tabs)/announcements')}
                >
                  <View style={styles.listIconContainer}>
                    <Bell size={20} color={!isRead ? Colors.primary : Colors.textSecondary} />
                  </View>
                  <View style={styles.listContent}>
                    <Text style={[styles.listTitle, !isRead && styles.unreadText]} numberOfLines={1}>
                      {announcement.subject}
                    </Text>
                    <Text style={styles.listSubtitle} numberOfLines={1}>
                      {announcement.message}
                    </Text>
                    <Text style={styles.listTimestamp}>
                      {formatDistanceToNow(new Date(announcement.createdAt), { addSuffix: true })}
                    </Text>
                  </View>
                  {!isRead && <View style={styles.unreadDot} />}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {openTodos.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t.dashboard.openTodos}</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/todos')}>
                <Text style={styles.viewAllText}>{t.common.viewAll}</Text>
              </TouchableOpacity>
            </View>
            {openTodos.slice(0, 5).map((todo) => {
              const isOverdue = todo.requiredCompletionDate && new Date(todo.requiredCompletionDate) < new Date();
              return (
                <TouchableOpacity
                  key={todo.id}
                  style={styles.listItem}
                  onPress={() => router.push('/(tabs)/todos')}
                >
                  <View style={styles.listIconContainer}>
                    <CheckSquare size={20} color={isOverdue ? Colors.danger : Colors.primary} />
                  </View>
                  <View style={styles.listContent}>
                    <Text style={styles.listTitle} numberOfLines={1}>
                      {todo.title}
                    </Text>
                    <Text style={styles.listSubtitle} numberOfLines={1}>
                      {todo.assignedToName || 'Unassigned'}
                    </Text>
                    {todo.requiredCompletionDate && (
                      <Text style={[styles.listTimestamp, isOverdue && styles.overdueText]}>
                        {t.dashboard.due}: {new Date(todo.requiredCompletionDate).toLocaleDateString('en-GB')}
                      </Text>
                    )}
                  </View>
                  {isOverdue && (
                    <View style={styles.overdueBadge}>
                      <Clock size={12} color={Colors.danger} />
                      <Text style={styles.overdueText}>{t.dashboard.overdue}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {user?.role !== 'superuser' ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t.dashboard.quickAccess}</Text>
            <View style={styles.modulesGrid}>
              {displayModules.slice(0, 6).map((module) => {
                const Icon = module.icon;
                return (
                  <Card
                    key={module.id}
                    onPress={module.onPress}
                    style={styles.moduleCard}
                    testID={`module-${module.id}`}
                  >
                    <View style={[styles.iconContainer, { backgroundColor: `${module.color}15` }]}>
                      <Icon size={28} color={module.color} />
                    </View>
                    <Text style={styles.moduleTitle}>{module.title}</Text>
                  </Card>
                );
              })}
            </View>
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t.dashboard.allModules}</Text>
            <View style={styles.modulesGrid}>
              {displayModules.map((module) => {
                const Icon = module.icon;
                return (
                  <Card
                    key={module.id}
                    onPress={module.onPress}
                    style={styles.moduleCard}
                    testID={`module-${module.id}`}
                  >
                    <View style={[styles.iconContainer, { backgroundColor: `${module.color}15` }]}>
                      <Icon size={28} color={module.color} />
                    </View>
                    <Text style={styles.moduleTitle}>{module.title}</Text>
                  </Card>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>

      <AnnouncementPopup />
      <AnnouncementDetailModal
        announcement={activePopupAnnouncement}
        visible={!!activePopupAnnouncement}
        onClose={dismissPopup}
      />

      <Modal
        visible={showProjectSwitcher}
        animationType="slide"
        transparent
        onRequestClose={() => setShowProjectSwitcher(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.projectSwitcherModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.project.switchProject}</Text>
              <TouchableOpacity onPress={() => setShowProjectSwitcher(false)}>
                <X size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalSubtitle}>{t.project.selectClient}</Text>
              
              {Array.from(new Set(MOCK_PROJECTS.map(p => p.clientName))).map((clientName) => (
                <View key={clientName} style={styles.clientSection}>
                  <TouchableOpacity
                    style={styles.clientOption}
                    onPress={() => {
                      const clientProject = MOCK_PROJECTS.find(p => p.clientName === clientName);
                      if (clientProject) {
                        selectProject(clientProject);
                        setShowProjectSwitcher(false);
                      }
                    }}
                  >
                    <Building2 size={24} color={Colors.primary} />
                    <View style={styles.clientInfo}>
                      <Text style={styles.clientName}>{clientName}</Text>
                      <Text style={styles.clientSubtext}>
                        {MOCK_PROJECTS.filter(p => p.clientName === clientName).length} project(s)
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xl * 2,
  },
  welcomeSection: {
    marginBottom: Spacing.lg,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  projectText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  statsSection: {
    marginBottom: Spacing.xl,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.textPrimary,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  statCard: {
    flex: 1,
    minWidth: 150,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.outline,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  statContent: {
    flex: 1,
  },
  statCount: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    color: Colors.textPrimary,
  },
  statTitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statSubtext: {
    fontSize: 11,
    color: Colors.info,
    marginTop: 2,
  },
  overdueText: {
    color: Colors.danger,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: 12,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  unreadItem: {
    backgroundColor: '#F0F9FF',
    borderColor: Colors.primary,
  },
  listIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: Colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  listContent: {
    flex: 1,
  },
  listTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  unreadText: {
    fontWeight: '700' as const,
  },
  listSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  listTimestamp: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
    marginLeft: Spacing.sm,
  },
  overdueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 6,
  },
  modulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  moduleCard: {
    flex: 1,
    minWidth: 100,
    maxWidth: '31%',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  moduleTitle: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    textAlign: 'center',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  projectSwitcherModal: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    width: '100%',
    maxWidth: 500,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.textPrimary,
  },
  modalBody: {
    padding: Spacing.lg,
  },
  modalSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  clientSection: {
    marginBottom: Spacing.md,
  },
  clientOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.outline,
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  clientSubtext: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  projectOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.background,
    borderRadius: 10,
    marginBottom: Spacing.sm,
    borderWidth: 2,
    borderColor: Colors.outline,
  },
  projectOptionActive: {
    backgroundColor: `${Colors.primary}10`,
    borderColor: Colors.primary,
  },
  projectInfo: {
    flex: 1,
  },
  projectName: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  projectNameActive: {
    color: Colors.primary,
  },
  projectCode: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  selectedIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
});

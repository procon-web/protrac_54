import { StyleSheet, Text, View, Pressable, Modal, ScrollView, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Menu, X, Home, BarChart3, FileText, AlertTriangle, Beaker, Shield, Users, FileStack, TrendingUp, Settings, LogOut, Calendar, UserCog, ChevronDown, ArrowLeft, Activity, Bell, CheckSquare, Building2, ListChecks, Search, Moon, Sun } from 'lucide-react-native';
import { useState, useRef, useEffect, ReactNode } from 'react';
import { useRouter } from 'expo-router';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Project } from '@/types';
import SyncStatusIndicator from './SyncStatusIndicator';
import { haptics } from '@/utils/haptics';

type HeaderProps = {
  title: string;
  showLogo?: boolean;
  showBack?: boolean;
  showProjectSwitcher?: boolean;
  rightElement?: ReactNode;
};

type MenuItem = {
  id: string;
  title: string;
  icon: any;
  route: string;
  requiresSuperuser?: boolean;
};

export default function Header({ title, showLogo = true, showBack = false, showProjectSwitcher = true, rightElement }: HeaderProps) {
  const insets = useSafeAreaInsets();
  const { selectedProject, projects, selectProject } = useApp();
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const { theme, isDark, toggleTheme } = useTheme();
  const router = useRouter();
  const [menuVisible, setMenuVisible] = useState(false);
  const [projectDropdownVisible, setProjectDropdownVisible] = useState(false);
  const [projectSwitcherVisible, setProjectSwitcherVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(-320)).current;

  useEffect(() => {
    if (menuVisible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    } else {
      Animated.spring(slideAnim, {
        toValue: -320,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    }
  }, [menuVisible, slideAnim]);

  const menuItems: MenuItem[] = [
    { id: 'dashboard', title: t.navigation.home, icon: Home, route: '/(tabs)' },
    { id: 'progress', title: t.navigation.progress, icon: BarChart3, route: '/(tabs)/progress' },
    { id: 'analytics', title: t.navigation.analytics, icon: Activity, route: '/analytics' },
    { id: 'daily-reports', title: t.navigation.dailyReports, icon: FileText, route: '/(tabs)/daily-reports' },
    { id: 'defects', title: t.navigation.defects, icon: AlertTriangle, route: '/(tabs)/defects' },
    { id: 'punchlists', title: 'Punch List', icon: ListChecks, route: '/(tabs)/punchlists' },
    { id: 'design-issues', title: t.navigation.designIssues, icon: Beaker, route: '/(tabs)/design-issues' },
    { id: 'safety', title: t.navigation.safety, icon: Shield, route: '/(tabs)/safety' },
    { id: 'schedule', title: t.navigation.schedule, icon: Calendar, route: '/schedule' },
    { id: 'resources', title: t.navigation.resources, icon: Users, route: '/(tabs)/resources' },
    { id: 'documents', title: t.navigation.documents, icon: FileStack, route: '/(tabs)/documents' },
    { id: 'announcements', title: t.navigation.announcements, icon: Bell, route: '/(tabs)/announcements' },
    { id: 'todos', title: t.navigation.todos, icon: CheckSquare, route: '/(tabs)/todos' },
    { id: 'reporting', title: t.navigation.reporting, icon: TrendingUp, route: '/(tabs)/reporting' },
    { id: 'user-management', title: t.navigation.userManagement, icon: UserCog, route: '/user-management' },
    { id: 'settings', title: t.navigation.settings, icon: Settings, route: '/(tabs)/settings' },
    { id: 'superuser-tools', title: t.navigation.superuserTools, icon: UserCog, route: '/superuser-tools', requiresSuperuser: true },
  ];

  const handleMenuItemPress = (route: string) => {
    setMenuVisible(false);
    router.push(route as any);
  };

  const handleLogout = () => {
    setMenuVisible(false);
    logout();
  };

  const handleSearch = async () => {
    await haptics.light();
    router.push('/global-search');
  };

  const handleThemeToggle = async () => {
    await haptics.light();
    await toggleTheme();
  };

  const handleProjectSwitch = async (project: Project) => {
    setProjectDropdownVisible(false);
    await selectProject(project);
    router.replace('/(tabs)');
  };

  const handleClientSwitch = (clientName: string) => {
    const clientProject = projects.find(p => p.clientName === clientName);
    if (clientProject) {
      selectProject(clientProject);
      setProjectSwitcherVisible(false);
      setMenuVisible(false);
      router.replace('/(tabs)');
    }
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  const availableProjects = user?.role === 'superuser' ? projects : projects.filter(p => p.id === selectedProject?.id || projects.length > 1);
  const showProjectSelector = showProjectSwitcher && availableProjects.length > 1;

  const filteredMenuItems = menuItems.filter(item => {
    if (item.requiresSuperuser && user?.role !== 'superuser') {
      return false;
    }
    return true;
  });

  return (
    <>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <View style={styles.left}>
          {showBack && (
            <Pressable
              onPress={handleBack}
              style={styles.menuButton}
              testID="back-button"
            >
              <ArrowLeft size={24} color={Colors.textPrimary} />
            </Pressable>
          )}
          <Pressable
            onPress={() => setMenuVisible(true)}
            style={styles.menuButton}
            testID="menu-button"
          >
            <Menu size={24} color={Colors.textPrimary} />
          </Pressable>
          {showProjectSelector ? (
            <Pressable
              onPress={() => setProjectDropdownVisible(true)}
              style={styles.projectSelector}
              testID="project-selector"
            >
              <Text style={styles.title} numberOfLines={1}>{selectedProject?.name || title}</Text>
              <ChevronDown size={16} color={Colors.textSecondary} />
            </Pressable>
          ) : (
            <Text style={styles.title}>{title}</Text>
          )}
        </View>
        <View style={styles.right}>
          <Pressable onPress={handleSearch} style={styles.iconButton} testID="search-button">
            <Search size={20} color={theme.textPrimary} />
          </Pressable>
          <SyncStatusIndicator />
        </View>
      </View>

      <Modal
        visible={menuVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setMenuVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setMenuVisible(false)}
        >
          <Animated.View style={[styles.drawerContainer, { transform: [{ translateX: slideAnim }] }]}>
            <Pressable onPress={(e) => e.stopPropagation()} style={{ flex: 1 }}>
              <View style={[styles.drawerHeader, { paddingTop: insets.top + Spacing.lg }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.drawerTitle}>ProTrac</Text>
                  <Text style={styles.drawerSubtitle}>{user?.name}</Text>
                  <Text style={styles.drawerRole}>{user?.role}</Text>
                </View>
                <Pressable
                  onPress={() => setMenuVisible(false)}
                  style={styles.closeButton}
                  testID="close-menu"
                >
                  <X size={24} color={Colors.surface} />
                </Pressable>
              </View>

              {user?.role === 'superuser' && (
                <Pressable
                  style={styles.switchClientButton}
                  onPress={() => {
                    setMenuVisible(false);
                    setProjectSwitcherVisible(true);
                  }}
                  testID="switch-client-button"
                >
                  <Building2 size={20} color={Colors.primary} />
                  <Text style={styles.switchClientButtonText}>{t.project.switchProject}</Text>
                </Pressable>
              )}

              <View style={styles.divider} />
              <ScrollView style={styles.drawerContent}>
                {filteredMenuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Pressable
                      key={item.id}
                      style={styles.menuItem}
                      onPress={() => handleMenuItemPress(item.route)}
                      testID={`menu-${item.id}`}
                    >
                      <Icon size={20} color={Colors.textSecondary} />
                      <Text style={styles.menuItemText}>{item.title}</Text>
                    </Pressable>
                  );
                })}

                <View style={styles.divider} />

                <Pressable
                  style={styles.menuItem}
                  onPress={handleLogout}
                  testID="menu-logout"
                >
                  <LogOut size={20} color={Colors.danger} />
                  <Text style={[styles.menuItemText, { color: Colors.danger }]}>{t.common.logout}</Text>
                </Pressable>
              </ScrollView>
              <View style={styles.drawerFooter}>
                <Pressable
                  style={styles.themeToggleButton}
                  onPress={handleThemeToggle}
                  testID="theme-toggle"
                >
                  {isDark ? (
                    <Sun size={20} color={theme.textPrimary} />
                  ) : (
                    <Moon size={20} color={theme.textPrimary} />
                  )}
                  <Text style={[styles.themeToggleText, { color: theme.textPrimary }]}>
                    {isDark ? 'Light Mode' : 'Dark Mode'}
                  </Text>
                </Pressable>
              </View>
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>

      <Modal
        visible={projectDropdownVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setProjectDropdownVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setProjectDropdownVisible(false)}
        >
          <View style={[styles.projectDropdown, { top: insets.top + 60 }]}>
            <Pressable onPress={(e) => e.stopPropagation()}>
              <View style={styles.projectDropdownHeader}>
                <Text style={styles.projectDropdownTitle}>{t.project.switchProject}</Text>
                <Pressable onPress={() => setProjectDropdownVisible(false)}>
                  <X size={20} color={Colors.textSecondary} />
                </Pressable>
              </View>
              <ScrollView style={styles.projectList}>
                {availableProjects.map((project) => (
                  <Pressable
                    key={project.id}
                    style={[
                      styles.projectItem,
                      selectedProject?.id === project.id && styles.projectItemActive,
                    ]}
                    onPress={() => handleProjectSwitch(project)}
                    testID={`project-switch-${project.id}`}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.projectItemName}>{project.name}</Text>
                      <Text style={styles.projectItemCode}>{project.code}</Text>
                    </View>
                    {selectedProject?.id === project.id && (
                      <View style={styles.activeIndicator} />
                    )}
                  </Pressable>
                ))}
              </ScrollView>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={projectSwitcherVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setProjectSwitcherVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={{ flex: 1 }}
            onPress={() => setProjectSwitcherVisible(false)}
          />
          <View style={styles.projectSwitcherModal}>
            <View style={styles.projectSwitcherHeader}>
              <Text style={styles.projectSwitcherTitle}>{t.project.switchProject}</Text>
              <Pressable onPress={() => setProjectSwitcherVisible(false)}>
                <X size={24} color={Colors.textPrimary} />
              </Pressable>
            </View>
            
            <ScrollView style={styles.projectSwitcherContent}>
              <Text style={styles.projectSwitcherSubtitle}>{t.project.selectClient}</Text>
              
              {Array.from(new Set(projects.map(p => p.clientName))).map((clientName) => (
                <Pressable
                  key={clientName}
                  style={styles.clientOption}
                  onPress={() => handleClientSwitch(clientName)}
                  testID={`client-switch-${clientName}`}
                >
                  <Building2 size={24} color={Colors.primary} />
                  <View style={styles.clientInfo}>
                    <Text style={styles.clientName}>{clientName}</Text>
                    <Text style={styles.clientSubtext}>
                      {projects.filter(p => p.clientName === clientName).length} project(s)
                    </Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  menuButton: {
    padding: Spacing.xs,
  },
  title: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  online: {
    backgroundColor: Colors.success,
  },
  offline: {
    backgroundColor: Colors.danger,
  },
  statusText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  logoPlaceholder: {
    width: 60,
    height: 19,
    backgroundColor: Colors.muted,
    borderRadius: 4,
    marginLeft: Spacing.sm,
  },
  projectSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    maxWidth: 200,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  drawerContainer: {
    width: '80%',
    maxWidth: 320,
    height: '100%',
    backgroundColor: Colors.surface,
  },
  drawerHeader: {
    padding: Spacing.lg,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  drawerTitle: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    color: Colors.surface,
    marginBottom: Spacing.xs,
  },
  drawerSubtitle: {
    fontSize: 14,
    color: Colors.surface,
    opacity: 0.9,
  },
  drawerRole: {
    fontSize: 12,
    color: Colors.surface,
    opacity: 0.7,
    marginTop: 2,
    textTransform: 'capitalize' as const,
  },
  closeButton: {
    padding: Spacing.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: radius.sm,
  },
  drawerContent: {
    flex: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  menuItemText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.outline,
    marginVertical: Spacing.sm,
  },
  projectDropdown: {
    position: 'absolute',
    left: Spacing.lg,
    right: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: radius.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    maxHeight: 400,
  },
  projectDropdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  projectDropdownTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  projectList: {
    maxHeight: 300,
  },
  projectItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  projectItemActive: {
    backgroundColor: Colors.muted,
  },
  projectItemName: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  projectItemCode: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  activeIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
  },
  switchClientButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    backgroundColor: `${Colors.primary}15`,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    borderRadius: radius.md,
  },
  switchClientButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  projectSwitcherModal: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  projectSwitcherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  projectSwitcherTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.textPrimary,
  },
  projectSwitcherContent: {
    padding: Spacing.lg,
  },
  projectSwitcherSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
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
    marginBottom: Spacing.md,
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
  iconButton: {
    padding: Spacing.xs,
  },
  drawerFooter: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  themeToggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.muted,
    borderRadius: radius.md,
  },
  themeToggleText: {
    fontSize: 16,
    fontWeight: '600' as const,
  },
});

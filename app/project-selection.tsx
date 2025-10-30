import { useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Building2, Calendar } from 'lucide-react-native';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { Project } from '@/types';

export default function ProjectSelectionScreen() {
  const { projects, selectProject, isOnline } = useApp();
  const { user } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [pinnedProjects, setPinnedProjects] = useState<string[]>([]);

  const handleProjectSelect = async (project: Project) => {
    await selectProject(project);
    router.replace('/(tabs)');
  };

  const togglePin = (projectId: string) => {
    setPinnedProjects(prev =>
      prev.includes(projectId)
        ? prev.filter(id => id !== projectId)
        : [...prev, projectId]
    );
  };

  const sortedProjects = [...projects].sort((a, b) => {
    const aIsPinned = pinnedProjects.includes(a.id);
    const bIsPinned = pinnedProjects.includes(b.id);
    if (aIsPinned && !bIsPinned) return -1;
    if (!aIsPinned && bIsPinned) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const renderProjectCard = ({ item }: { item: Project }) => {
    const isPinned = pinnedProjects.includes(item.id);

    return (
      <Pressable
        style={({ pressed }) => [
          styles.projectCard,
          pressed && styles.projectCardPressed,
        ]}
        onPress={() => handleProjectSelect(item)}
        onLongPress={() => togglePin(item.id)}
        testID={`project-card-${item.id}`}
      >
        <View style={styles.cardHeader}>
          <View style={styles.projectIcon}>
            <Building2 size={24} color={Colors.primary} />
          </View>
          {item.clientLogoUrl ? (
            <Image
              source={{ uri: item.clientLogoUrl }}
              style={styles.clientLogo}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.clientLogoPlaceholder} />
          )}
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.projectName} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.projectCode}>{item.code}</Text>
          <Text style={styles.projectVersion}>Version {item.version}</Text>

          <View style={styles.cardFooter}>
            <View style={styles.clientInfo}>
              <Text style={styles.clientLabel}>Client:</Text>
              <Text style={styles.clientName} numberOfLines={1}>
                {item.clientName}
              </Text>
            </View>
            <View style={styles.dateInfo}>
              <Calendar size={12} color={Colors.textSecondary} />
              <Text style={styles.dateText}>{formatDate(item.createdAt)}</Text>
            </View>
          </View>

          {isPinned && (
            <View style={styles.pinnedBadge}>
              <Text style={styles.pinnedText}>Pinned</Text>
            </View>
          )}
        </View>

        <View style={[styles.statusIndicator, item.status === 'active' ? styles.statusActive : styles.statusArchived]} />
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Select Project</Text>
          <View style={styles.onlineIndicator}>
            <View style={[styles.statusDot, isOnline ? styles.statusDotOnline : styles.statusDotOffline]} />
            <Text style={styles.statusText}>{isOnline ? 'Online' : 'Offline'}</Text>
          </View>
        </View>
        <View style={styles.logoPlaceholder} />
      </View>

      {user?.role === 'superuser' && (
        <View style={styles.userInfo}>
          <Text style={styles.userInfoText}>
            Logged in as: <Text style={styles.userInfoBold}>{user.name}</Text> (Superuser)
          </Text>
        </View>
      )}

      <FlatList
        data={sortedProjects}
        renderItem={renderProjectCard}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Building2 size={64} color={Colors.outline} />
            <Text style={styles.emptyTitle}>No Projects Available</Text>
            <Text style={styles.emptyText}>
              Contact your administrator to get access to projects.
            </Text>
          </View>
        }
      />

      <View style={styles.hint}>
        <Text style={styles.hintText}>Long press a project card to pin/unpin</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  onlineIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusDotOnline: {
    backgroundColor: Colors.success,
  },
  statusDotOffline: {
    backgroundColor: Colors.danger,
  },
  statusText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  logoPlaceholder: {
    width: 40,
    height: 40,
    backgroundColor: Colors.primary,
    borderRadius: 8,
  },
  userInfo: {
    backgroundColor: Colors.info,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  userInfoText: {
    fontSize: 14,
    color: Colors.surface,
  },
  userInfoBold: {
    fontWeight: '700' as const,
  },
  listContent: {
    padding: Spacing.lg,
    flexGrow: 1,
  },
  columnWrapper: {
    gap: Spacing.lg,
  },
  projectCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: Colors.outline,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  projectCardPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.muted,
  },
  projectIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clientLogo: {
    width: 32,
    height: 32,
    borderRadius: 4,
  },
  clientLogoPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 4,
    backgroundColor: Colors.outline,
  },
  cardContent: {
    padding: Spacing.md,
  },
  projectName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
    minHeight: 40,
  },
  projectCode: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  projectVersion: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  cardFooter: {
    gap: Spacing.xs,
  },
  clientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  clientLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  clientName: {
    fontSize: 11,
    color: Colors.textPrimary,
    fontWeight: '500' as const,
    flex: 1,
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dateText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  pinnedBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: Colors.warning,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderBottomLeftRadius: radius.sm,
  },
  pinnedText: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: Colors.surface,
  },
  statusIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 4,
    height: '100%',
  },
  statusActive: {
    backgroundColor: Colors.success,
  },
  statusArchived: {
    backgroundColor: Colors.outline,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xxl * 2,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
  },
  hint: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.muted,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  hintText: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});

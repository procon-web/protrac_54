import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  FlatList,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Keyboard,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Search, X, FileText, AlertTriangle, Beaker, Shield, CheckSquare, ListChecks, Clock, ArrowRight } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/contexts/ThemeContext';
import { useApp } from '@/contexts/AppContext';
import { useRecents } from '@/contexts/RecentsContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Spacing from '@/constants/spacing';

type SearchResult = {
  id: string;
  type: 'daily-report' | 'defect' | 'design-issue' | 'safety' | 'todo' | 'punchlist' | 'document';
  title: string;
  subtitle?: string;
  route: string;
  timestamp?: string;
};

export default function GlobalSearchScreen() {
  const { theme } = useTheme();
  const { selectedProject } = useApp();
  const { recentItems, addRecent } = useRecents();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);

  const searchAllData = useCallback(async (query: string): Promise<SearchResult[]> => {
    if (!query.trim()) return [];

    const searchResults: SearchResult[] = [];
    const lowerQuery = query.toLowerCase();

    try {
      const [dailyReports, defects, designIssues, safetyReports, todos, punchlists] = await Promise.all([
        AsyncStorage.getItem('daily_reports'),
        AsyncStorage.getItem('defects'),
        AsyncStorage.getItem('design_issues'),
        AsyncStorage.getItem('safety_reports'),
        AsyncStorage.getItem('todos'),
        AsyncStorage.getItem('punchlists'),
      ]);

      if (dailyReports) {
        const parsed = JSON.parse(dailyReports);
        parsed
          .filter((r: any) => r.projectId === selectedProject?.id)
          .forEach((report: any) => {
            if (
              report.weatherDescription?.toLowerCase().includes(lowerQuery) ||
              report.generalNotes?.toLowerCase().includes(lowerQuery) ||
              report.safetyNotes?.toLowerCase().includes(lowerQuery)
            ) {
              searchResults.push({
                id: report.id,
                type: 'daily-report',
                title: `Daily Report - ${new Date(report.date).toLocaleDateString()}`,
                subtitle: report.weatherDescription || report.generalNotes,
                route: '/(tabs)/daily-reports',
                timestamp: report.date,
              });
            }
          });
      }

      if (defects) {
        const parsed = JSON.parse(defects);
        parsed
          .filter((d: any) => d.projectId === selectedProject?.id)
          .forEach((defect: any) => {
            if (
              defect.title?.toLowerCase().includes(lowerQuery) ||
              defect.description?.toLowerCase().includes(lowerQuery) ||
              defect.location?.toLowerCase().includes(lowerQuery)
            ) {
              searchResults.push({
                id: defect.id,
                type: 'defect',
                title: defect.title,
                subtitle: defect.description,
                route: '/(tabs)/defects',
                timestamp: defect.dateReported,
              });
            }
          });
      }

      if (designIssues) {
        const parsed = JSON.parse(designIssues);
        parsed
          .filter((d: any) => d.projectId === selectedProject?.id)
          .forEach((issue: any) => {
            if (
              issue.title?.toLowerCase().includes(lowerQuery) ||
              issue.description?.toLowerCase().includes(lowerQuery) ||
              issue.location?.toLowerCase().includes(lowerQuery)
            ) {
              searchResults.push({
                id: issue.id,
                type: 'design-issue',
                title: issue.title,
                subtitle: issue.description,
                route: '/(tabs)/design-issues',
                timestamp: issue.dateIdentified,
              });
            }
          });
      }

      if (safetyReports) {
        const parsed = JSON.parse(safetyReports);
        parsed
          .filter((s: any) => s.projectId === selectedProject?.id)
          .forEach((safety: any) => {
            if (
              safety.title?.toLowerCase().includes(lowerQuery) ||
              safety.description?.toLowerCase().includes(lowerQuery) ||
              safety.location?.toLowerCase().includes(lowerQuery)
            ) {
              searchResults.push({
                id: safety.id,
                type: 'safety',
                title: safety.title,
                subtitle: safety.description,
                route: '/(tabs)/safety',
                timestamp: safety.dateReported,
              });
            }
          });
      }

      if (todos) {
        const parsed = JSON.parse(todos);
        parsed
          .filter((t: any) => t.projectId === selectedProject?.id)
          .forEach((todo: any) => {
            if (
              todo.title?.toLowerCase().includes(lowerQuery) ||
              todo.description?.toLowerCase().includes(lowerQuery)
            ) {
              searchResults.push({
                id: todo.id,
                type: 'todo',
                title: todo.title,
                subtitle: todo.description,
                route: '/(tabs)/todos',
                timestamp: todo.createdAt,
              });
            }
          });
      }

      if (punchlists) {
        const parsed = JSON.parse(punchlists);
        parsed
          .filter((p: any) => p.projectId === selectedProject?.id)
          .forEach((punchlist: any) => {
            if (
              punchlist.title?.toLowerCase().includes(lowerQuery) ||
              punchlist.description?.toLowerCase().includes(lowerQuery) ||
              punchlist.location?.toLowerCase().includes(lowerQuery)
            ) {
              searchResults.push({
                id: punchlist.id,
                type: 'punchlist',
                title: punchlist.title,
                subtitle: punchlist.description,
                route: '/(tabs)/punchlists',
                timestamp: punchlist.dateReported,
              });
            }
          });
      }
    } catch (error) {
      console.error('Search error:', error);
    }

    return searchResults.sort((a, b) => {
      if (!a.timestamp || !b.timestamp) return 0;
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });
  }, [selectedProject]);

  useEffect(() => {
    const performSearch = async () => {
      if (searchQuery.trim().length < 2) {
        setResults([]);
        return;
      }

      setIsSearching(true);
      const searchResults = await searchAllData(searchQuery);
      setResults(searchResults);
      setIsSearching(false);
    };

    const debounce = setTimeout(performSearch, 300);
    return () => clearTimeout(debounce);
  }, [searchQuery, searchAllData]);

  const handleSelectResult = useCallback(async (result: SearchResult) => {
    if (Platform.OS !== 'web') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    await addRecent({
      id: result.id,
      type: result.type,
      title: result.title,
      subtitle: result.subtitle,
      route: result.route,
      projectId: selectedProject?.id,
    });

    Keyboard.dismiss();
    router.push(result.route as any);
  }, [addRecent, selectedProject, router]);

  const getIcon = (type: SearchResult['type']) => {
    const iconProps = { size: 20, color: theme.textSecondary };
    switch (type) {
      case 'daily-report':
        return <FileText {...iconProps} />;
      case 'defect':
        return <AlertTriangle {...iconProps} />;
      case 'design-issue':
        return <Beaker {...iconProps} />;
      case 'safety':
        return <Shield {...iconProps} />;
      case 'todo':
        return <CheckSquare {...iconProps} />;
      case 'punchlist':
        return <ListChecks {...iconProps} />;
      default:
        return <FileText {...iconProps} />;
    }
  };

  const recentSearches = useMemo(() => {
    return recentItems.slice(0, 5);
  }, [recentItems]);

  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.outline }]}>
        <View style={[styles.searchContainer, { backgroundColor: theme.muted }]}>
          <Search size={20} color={theme.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: theme.textPrimary }]}
            placeholder="Search everything..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
            returnKeyType="search"
          />
          {(searchQuery.length > 0 || isSearching) && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
              {isSearching ? (
                <ActivityIndicator size="small" color={theme.textSecondary} />
              ) : (
                <X size={20} color={theme.textSecondary} />
              )}
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity onPress={() => router.back()} style={styles.cancelButton}>
          <Text style={[styles.cancelText, { color: theme.primary }]}>Cancel</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={searchQuery.trim().length < 2 ? [] : results}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          searchQuery.trim().length < 2 && recentSearches.length > 0 ? (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Clock size={16} color={theme.textSecondary} />
                <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Recent</Text>
              </View>
              {recentSearches.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.resultItem, { backgroundColor: theme.surface, borderBottomColor: theme.outline }]}
                  onPress={() => handleSelectResult({
                    id: item.id,
                    type: item.type as any,
                    title: item.title,
                    subtitle: item.subtitle,
                    route: item.route || '/(tabs)',
                  })}
                >
                  <View style={[styles.iconContainer, { backgroundColor: theme.muted }]}>
                    {getIcon(item.type as any)}
                  </View>
                  <View style={styles.resultContent}>
                    <Text style={[styles.resultTitle, { color: theme.textPrimary }]} numberOfLines={1}>
                      {item.title}
                    </Text>
                    {item.subtitle && (
                      <Text style={[styles.resultSubtitle, { color: theme.textSecondary }]} numberOfLines={1}>
                        {item.subtitle}
                      </Text>
                    )}
                  </View>
                  <ArrowRight size={16} color={theme.textSecondary} />
                </TouchableOpacity>
              ))}
            </View>
          ) : null
        }
        ListEmptyComponent={
          searchQuery.trim().length >= 2 && !isSearching ? (
            <View style={styles.emptyContainer}>
              <Search size={48} color={theme.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No results found</Text>
              <Text style={[styles.emptySubtext, { color: theme.textSecondary }]}>
                Try searching with different keywords
              </Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.resultItem, { backgroundColor: theme.surface, borderBottomColor: theme.outline }]}
            onPress={() => handleSelectResult(item)}
          >
            <View style={[styles.iconContainer, { backgroundColor: theme.muted }]}>
              {getIcon(item.type)}
            </View>
            <View style={styles.resultContent}>
              <Text style={[styles.resultTitle, { color: theme.textPrimary }]} numberOfLines={1}>
                {item.title}
              </Text>
              {item.subtitle && (
                <Text style={[styles.resultSubtitle, { color: theme.textSecondary }]} numberOfLines={2}>
                  {item.subtitle}
                </Text>
              )}
            </View>
            <ArrowRight size={16} color={theme.textSecondary} />
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 10,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
  clearButton: {
    padding: 4,
  },
  cancelButton: {
    marginLeft: Spacing.md,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600' as const,
  },
  listContent: {
    flexGrow: 1,
  },
  section: {
    padding: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    textTransform: 'uppercase',
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.md,
    borderBottomWidth: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultContent: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    marginBottom: 2,
  },
  resultSubtitle: {
    fontSize: 13,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl * 2,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600' as const,
    marginTop: Spacing.md,
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
});

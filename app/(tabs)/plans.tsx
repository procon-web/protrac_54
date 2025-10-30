import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Modal,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Plus, FileText, Layers, Filter, Search, Download, Eye, Archive } from 'lucide-react-native';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import { Plan, PlanLayer } from '@/types';
import Button from '@/components/Button';

export default function PlansScreen() {
  const router = useRouter();
  const { selectedProject } = useApp();
  const { user } = useAuth();
  
  const [plans, setPlans] = useState<Plan[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLayer, setSelectedLayer] = useState<PlanLayer | 'all'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [showAsBuiltOnly, setShowAsBuiltOnly] = useState(false);

  const layers: { value: PlanLayer | 'all'; label: string }[] = [
    { value: 'all', label: 'All Layers' },
    { value: 'architectural', label: 'Architectural' },
    { value: 'structural', label: 'Structural' },
    { value: 'mechanical', label: 'Mechanical' },
    { value: 'electrical', label: 'Electrical' },
    { value: 'plumbing', label: 'Plumbing' },
    { value: 'landscape', label: 'Landscape' },
    { value: 'fire_protection', label: 'Fire Protection' },
    { value: 'other', label: 'Other' },
  ];

  const filteredPlans = useMemo(() => {
    return plans.filter((plan) => {
      const matchesSearch = plan.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        plan.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesLayer = selectedLayer === 'all' || plan.layer === selectedLayer;
      const matchesAsBuilt = !showAsBuiltOnly || plan.isAsBuilt;
      
      return matchesSearch && matchesLayer && matchesAsBuilt;
    });
  }, [plans, searchQuery, selectedLayer, showAsBuiltOnly]);

  const groupedPlans = useMemo(() => {
    const groups: Record<string, Plan[]> = {};
    
    filteredPlans.forEach((plan) => {
      const key = plan.buildingName + (plan.floorName ? ` - ${plan.floorName}` : '');
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(plan);
    });
    
    return groups;
  }, [filteredPlans]);

  const handleAddPlan = () => {
    if (!selectedProject) {
      Alert.alert('Error', 'Please select a project first');
      return;
    }
    router.push('/plan-upload');
  };

  const handleViewPlan = (plan: Plan) => {
    router.push({
      pathname: '/plan-viewer',
      params: { planId: plan.id },
    });
  };

  const handleComparePlans = () => {
    if (plans.length < 2) {
      Alert.alert('Info', 'You need at least 2 plans to compare');
      return;
    }
    router.push('/plan-comparison');
  };

  const renderPlanItem = ({ item }: { item: Plan }) => (
    <TouchableOpacity
      style={styles.planCard}
      onPress={() => handleViewPlan(item)}
      activeOpacity={0.7}
    >
      <View style={styles.planHeader}>
        <View style={styles.planIcon}>
          <FileText size={24} color={Colors.primary} />
        </View>
        <View style={styles.planInfo}>
          <Text style={styles.planName}>{item.name}</Text>
          <Text style={styles.planMeta}>
            Version {item.version} • {item.layer}
          </Text>
          {item.description && (
            <Text style={styles.planDescription} numberOfLines={2}>
              {item.description}
            </Text>
          )}
        </View>
      </View>
      
      <View style={styles.planFooter}>
        <View style={styles.planTags}>
          {item.isAsBuilt && (
            <View style={styles.tag}>
              <Text style={styles.tagText}>As-Built</Text>
            </View>
          )}
          {item.markups.length > 0 && (
            <View style={[styles.tag, styles.tagMarkup]}>
              <Text style={[styles.tagText, styles.tagMarkupText]}>
                {item.markups.length} Markup{item.markups.length > 1 ? 's' : ''}
              </Text>
            </View>
          )}
        </View>
        
        <Text style={styles.planDate}>
          {new Date(item.uploadedAt).toLocaleDateString()}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderGroup = (buildingFloor: string) => {
    const groupPlans = groupedPlans[buildingFloor];
    
    return (
      <View key={buildingFloor} style={styles.group}>
        <Text style={styles.groupTitle}>{buildingFloor}</Text>
        {groupPlans.map((plan) => (
          <View key={plan.id}>
            {renderPlanItem({ item: plan })}
          </View>
        ))}
      </View>
    );
  };

  if (!selectedProject) {
    return (
      <View style={styles.container}>
        <Stack.Screen
          options={{
            title: 'Plans',
            headerStyle: { backgroundColor: Colors.background },
          }}
        />
        <View style={styles.emptyState}>
          <FileText size={64} color={Colors.textSecondary} />
          <Text style={styles.emptyText}>Please select a project</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Plans',
          headerStyle: { backgroundColor: Colors.background },
          headerRight: () => (
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={handleComparePlans}
                style={styles.headerButton}
              >
                <Layers size={22} color={Colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShowFilters(!showFilters)}
                style={styles.headerButton}
              >
                <Filter size={22} color={Colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleAddPlan}
                style={styles.headerButton}
              >
                <Plus size={22} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      <View style={styles.searchContainer}>
        <Search size={20} color={Colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search plans..."
          placeholderTextColor={Colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {showFilters && (
        <View style={styles.filters}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {layers.map((layer) => (
              <TouchableOpacity
                key={layer.value}
                style={[
                  styles.filterChip,
                  selectedLayer === layer.value && styles.filterChipActive,
                ]}
                onPress={() => setSelectedLayer(layer.value)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selectedLayer === layer.value && styles.filterChipTextActive,
                  ]}
                >
                  {layer.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          
          <TouchableOpacity
            style={[styles.asBuiltToggle, showAsBuiltOnly && styles.asBuiltToggleActive]}
            onPress={() => setShowAsBuiltOnly(!showAsBuiltOnly)}
          >
            <Text style={[styles.asBuiltText, showAsBuiltOnly && styles.asBuiltTextActive]}>
              As-Built Only
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {filteredPlans.length === 0 ? (
        <View style={styles.emptyState}>
          <FileText size={64} color={Colors.textSecondary} />
          <Text style={styles.emptyText}>
            {plans.length === 0 ? 'No plans uploaded yet' : 'No plans match your filters'}
          </Text>
          {plans.length === 0 && user?.role !== 'viewer' && (
            <Button
              title="Upload First Plan"
              onPress={handleAddPlan}
              style={styles.emptyButton}
            />
          )}
        </View>
      ) : (
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {Object.keys(groupedPlans).map(renderGroup)}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginRight: Spacing.md,
  },
  headerButton: {
    padding: Spacing.xs,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: Spacing.md,
    fontSize: 16,
    color: Colors.text,
  },
  filters: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: Spacing.sm,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500' as const,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  asBuiltToggle: {
    marginTop: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignSelf: 'flex-start',
  },
  asBuiltToggleActive: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  asBuiltText: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500' as const,
  },
  asBuiltTextActive: {
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  group: {
    marginBottom: Spacing.lg,
  },
  groupTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.text,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  planCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    padding: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  planHeader: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  planIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 4,
  },
  planMeta: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  planDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  planFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planTags: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  tag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: Colors.success + '20',
  },
  tagText: {
    fontSize: 12,
    color: Colors.success,
    fontWeight: '600' as const,
  },
  tagMarkup: {
    backgroundColor: Colors.primary + '20',
  },
  tagMarkupText: {
    color: Colors.primary,
  },
  planDate: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyText: {
    fontSize: 18,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
    textAlign: 'center',
  },
  emptyButton: {
    marginTop: Spacing.lg,
  },
});

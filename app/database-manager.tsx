import { useState, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View, TouchableOpacity, TextInput, Alert, Platform, Modal, FlatList, ActivityIndicator } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import { Database, Upload, Download, Plus, Trash2, Edit, X, Search, Filter, RefreshCw, Cloud, HardDrive, Loader } from 'lucide-react-native';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import * as DocumentPicker from 'expo-document-picker';
import { firebaseService, CollectionName } from '@/services/firebase';

type Collection = 'users' | 'projects' | 'dailyReports' | 'defects' | 'designIssues' | 'safetyReports' | 'resources' | 'documents' | 'progressTracker' | 'divisions' | 'categories' | 'trades' | 'companies' | 'buildings' | 'todos' | 'announcements';

type DataRecord = {
  id: string;
  [key: string]: any;
};

type DatabaseSource = 'local' | 'firebase';

const COLLECTION_SCHEMAS = {
  users: ['id', 'email', 'name', 'role', 'companyId', 'companyName', 'status'],
  projects: ['id', 'name', 'code', 'clientId', 'clientName', 'status', 'version'],
  dailyReports: ['id', 'projectId', 'date', 'buildingId', 'weather', 'reportedBy'],
  defects: ['id', 'projectId', 'title', 'description', 'severity', 'status', 'tradeId', 'buildingId', 'floorId', 'roomId', 'assignedTo', 'dueDate'],
  designIssues: ['id', 'projectId', 'title', 'description', 'severity', 'status', 'discipline', 'buildingId', 'floorId', 'roomId', 'assignedTo', 'dueDate'],
  safetyReports: ['id', 'projectId', 'title', 'severity', 'status', 'buildingId', 'assignedTo', 'dueDate'],
  resources: ['id', 'name', 'type', 'status', 'contact', 'trade'],
  documents: ['id', 'name', 'category', 'version', 'uploadedBy', 'uploadedAt'],
  progressTracker: ['buildingId', 'buildingName', 'floorId', 'floorName', 'roomId', 'roomName', 'roomType', 'tradeId', 'tradeName', 'categoryId', 'categoryName', 'progress', 'isNA'],
  divisions: ['id', 'code', 'title', 'name', 'displayOrder'],
  categories: ['id', 'divisionId', 'code', 'title', 'name', 'displayOrder'],
  trades: ['id', 'categoryId', 'divisionId', 'code', 'title', 'displayOrder'],
  companies: ['id', 'name', 'type', 'ceo', 'status', 'address', 'telephone', 'email'],
  buildings: ['id', 'name', 'projectId'],
  todos: ['id', 'reference', 'projectId', 'title', 'notes', 'priority', 'status', 'assignedToId', 'requiredCompletionDate'],
  announcements: ['id', 'projectIds', 'subject', 'message', 'priority', 'createdBy', 'createdAt'],
};

export default function DatabaseManagerScreen() {
  const { user } = useAuth();
  const { tradeCategories, isFirebaseEnabled } = useApp();
  const router = useRouter();
  const [selectedCollection, setSelectedCollection] = useState<Collection>('users');
  const [databaseSource, setDatabaseSource] = useState<DatabaseSource>('local');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<DataRecord | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  
  const [mockData, setMockData] = useState<Record<Collection, DataRecord[]>>({
    users: [
      { id: '1', email: 'john@example.com', name: 'John Doe', role: 'admin', companyId: 'c1', companyName: 'ABC Corp', status: 'active' },
      { id: '2', email: 'jane@example.com', name: 'Jane Smith', role: 'engineer', companyId: 'c2', companyName: 'XYZ Ltd', status: 'active' },
    ],
    projects: [
      { id: 'p1', name: 'Project Alpha', code: 'PA-001', clientId: 'c1', clientName: 'Client A', status: 'active', version: '1.0' },
      { id: 'p2', name: 'Project Beta', code: 'PB-002', clientId: 'c2', clientName: 'Client B', status: 'active', version: '1.5' },
    ],
    dailyReports: [],
    defects: [],
    designIssues: [],
    safetyReports: [],
    resources: [],
    documents: [],
    progressTracker: [],
    divisions: tradeCategories.map((d, i) => ({ id: d.id, code: d.code || '', title: d.title, name: d.title, displayOrder: i + 1 })),
    categories: tradeCategories.flatMap(d => (d.categories || []).map((c, i) => ({ id: c.id, divisionId: d.id, code: c.code || '', title: c.title, name: c.title, displayOrder: i + 1 }))),
    trades: tradeCategories.flatMap(d => (d.categories || []).flatMap(c => (c.trades || []).map((t, i) => ({ id: t.id, categoryId: c.id, divisionId: d.id, code: t.code || '', title: t.title, displayOrder: i + 1 })))),
    companies: [],
    buildings: [],
    todos: [],
    announcements: [],
  });

  const collections = useMemo(() => [
    { id: 'users' as Collection, name: 'Users', icon: '👤', description: 'User accounts and profiles' },
    { id: 'projects' as Collection, name: 'Projects', icon: '📁', description: 'Project configurations' },
    { id: 'companies' as Collection, name: 'Companies', icon: '🏢', description: 'Client and contractor companies' },
    { id: 'buildings' as Collection, name: 'Buildings', icon: '🏗️', description: 'Building structures and floors' },
    { id: 'divisions' as Collection, name: 'Divisions', icon: '📋', description: 'MasterFormat divisions' },
    { id: 'categories' as Collection, name: 'Categories', icon: '📂', description: 'Trade categories within divisions' },
    { id: 'trades' as Collection, name: 'Trades', icon: '🔧', description: 'Individual trade items' },
    { id: 'dailyReports' as Collection, name: 'Daily Reports', icon: '📅', description: 'Site daily activity logs' },
    { id: 'defects' as Collection, name: 'Defects', icon: '⚠️', description: 'Defect tracking records' },
    { id: 'designIssues' as Collection, name: 'Design Issues', icon: '📐', description: 'Design and RFI records' },
    { id: 'safetyReports' as Collection, name: 'Safety Reports', icon: '🦺', description: 'Safety incident reports' },
    { id: 'resources' as Collection, name: 'Resources', icon: '⚡', description: 'Labor and equipment data' },
    { id: 'documents' as Collection, name: 'Documents', icon: '📄', description: 'Document control records' },
    { id: 'progressTracker' as Collection, name: 'Progress Tracker', icon: '📊', description: 'Room progress and completion data' },
    { id: 'todos' as Collection, name: 'Todos', icon: '✓', description: 'Task and action items' },
    { id: 'announcements' as Collection, name: 'Announcements', icon: '📢', description: 'System announcements' },
  ], []);

  const currentData = useMemo(() => {
    let data = mockData[selectedCollection] || [];
    
    if (searchQuery) {
      data = data.filter(record => 
        Object.values(record).some(value => 
          String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    if (Object.keys(activeFilters).length > 0) {
      data = data.filter(record => 
        Object.entries(activeFilters).every(([key, value]) => {
          if (!value) return true;
          return String(record[key]).toLowerCase().includes(String(value).toLowerCase());
        })
      );
    }

    return data;
  }, [mockData, selectedCollection, searchQuery, activeFilters]);

  const currentSchema = COLLECTION_SCHEMAS[selectedCollection] || ['id'];

  if (user?.role !== 'superuser') {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Access Denied', headerShown: true }} />
        <View style={styles.accessDenied}>
          <Text style={styles.accessDeniedText}>Superuser access required</Text>
        </View>
      </View>
    );
  }

  const handleAddRecord = () => {
    const newRecord: DataRecord = { id: `new_${Date.now()}` };
    currentSchema.forEach(field => {
      if (field !== 'id') {
        newRecord[field] = formData[field] || '';
      }
    });

    setMockData(prev => ({
      ...prev,
      [selectedCollection]: [...prev[selectedCollection], newRecord],
    }));

    Alert.alert('Success', `New ${selectedCollection} record created`);
    setShowAddModal(false);
    setFormData({});
  };

  const handleUpdateRecord = () => {
    if (!selectedRecord) return;

    const updatedData = mockData[selectedCollection].map(record =>
      record.id === selectedRecord.id ? { ...record, ...formData } : record
    );

    setMockData(prev => ({
      ...prev,
      [selectedCollection]: updatedData,
    }));

    Alert.alert('Success', `${selectedCollection} record updated`);
    setShowEditModal(false);
    setSelectedRecord(null);
    setFormData({});
  };

  const handleDeleteRecord = (recordId: string) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this record? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updatedData = mockData[selectedCollection].filter(r => r.id !== recordId);
            setMockData(prev => ({
              ...prev,
              [selectedCollection]: updatedData,
            }));
            Alert.alert('Success', 'Record deleted');
          },
        },
      ]
    );
  };

  const handleExportCSV = async () => {
    const data = currentData;
    if (data.length === 0) {
      Alert.alert('Error', 'No data to export');
      return;
    }

    const csvContent = [
      currentSchema.join(','),
      ...data.map(record => 
        currentSchema.map(field => `"${String(record[field] || '')}"`).join(',')
      )
    ].join('\n');

    const filename = `${selectedCollection}_export_${new Date().toISOString().split('T')[0]}.csv`;

    if (Platform.OS === 'web') {
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      Alert.alert('Success', `Exported ${data.length} records to ${filename}`);
    } else {
      Alert.alert('Export Complete', `Exported ${data.length} records\nFile: ${filename}`);
    }
  };

  const parseCSV = (csvContent: string): any[] => {
    const lines = csvContent.split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const rows = lines.slice(1).map(line => {
      const values: string[] = [];
      let currentValue = '';
      let insideQuotes = false;

      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        
        if (char === '"') {
          insideQuotes = !insideQuotes;
        } else if (char === ',' && !insideQuotes) {
          values.push(currentValue.trim().replace(/^"|"$/g, ''));
          currentValue = '';
        } else {
          currentValue += char;
        }
      }
      values.push(currentValue.trim().replace(/^"|"$/g, ''));

      const obj: any = {};
      headers.forEach((header, index) => {
        obj[header] = values[index] || '';
      });
      return obj;
    });

    return rows;
  };

  const handleImportCSV = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'text/comma-separated-values', 'application/csv'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      setIsLoading(true);

      if (Platform.OS === 'web') {
        const response = await fetch(result.assets[0].uri);
        const csvContent = await response.text();
        const parsedData = parseCSV(csvContent);

        console.log(`Importing ${parsedData.length} records to ${selectedCollection}`);

        Alert.alert(
          'Confirm Import',
          `Import ${parsedData.length} records to ${selectedCollection}? Existing records will not be affected.`,
          [
            { text: 'Cancel', style: 'cancel', onPress: () => setIsLoading(false) },
            {
              text: 'Import',
              onPress: () => {
                setMockData(prev => ({
                  ...prev,
                  [selectedCollection]: [...prev[selectedCollection], ...parsedData],
                }));
                setIsLoading(false);
                Alert.alert('Success', `Imported ${parsedData.length} records to ${selectedCollection}`);
              },
            },
          ]
        );
      } else {
        setIsLoading(false);
        Alert.alert('Import Complete', `File: ${result.assets[0].name}`);
      }
    } catch (error) {
      console.error('Import error:', error);
      Alert.alert('Error', 'Failed to import CSV file');
      setIsLoading(false);
    }
  };

  const handleSyncToFirebase = async () => {
    if (!isFirebaseEnabled) {
      Alert.alert('Firebase Not Configured', 'Please add Firebase credentials to your .env file to enable cloud sync.');
      return;
    }

    if (databaseSource === 'local') {
      Alert.alert('Switch to Firebase', 'Please switch to Firebase mode to sync data.');
      return;
    }

    setIsSyncing(true);
    try {
      console.log(`Syncing ${selectedCollection} to Firebase...`);
      
      const collectionName = selectedCollection as CollectionName;
      await firebaseService.syncToFirebase(collectionName, currentData);
      
      Alert.alert('Success', `${selectedCollection} synced to Firebase\n\nRecords: ${currentData.length} records synced successfully`);
    } catch (error) {
      console.error('Firebase sync error:', error);
      Alert.alert('Sync Failed', `Failed to sync ${selectedCollection} to Firebase. Please check your connection and try again.`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleBulkDelete = () => {
    Alert.alert(
      'Bulk Delete',
      `Delete all ${currentData.length} records from ${selectedCollection}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: () => {
            setMockData(prev => ({
              ...prev,
              [selectedCollection]: [],
            }));
            Alert.alert('Success', `Deleted all records from ${selectedCollection}`);
          },
        },
      ]
    );
  };

  const renderRecordItem = ({ item }: { item: DataRecord }) => (
    <Card style={styles.recordCard}>
      <View style={styles.recordHeader}>
        <Text style={styles.recordId}>ID: {item.id}</Text>
        <View style={styles.recordActions}>
          <TouchableOpacity
            onPress={() => {
              setSelectedRecord(item);
              setFormData(item);
              setShowEditModal(true);
            }}
            style={{ flex: 1 }}
          >
            <Edit size={16} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleDeleteRecord(item.id)}
            style={{ flex: 1 }}
          >
            <Trash2 size={16} color={Colors.danger} />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.recordFields}>
        {currentSchema.slice(0, 5).map(field => (
          <View key={field} style={styles.recordField}>
            <Text style={styles.fieldLabel}>{field}:</Text>
            <Text style={styles.fieldValue} numberOfLines={1}>
              {String(item[field] || '-')}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );

  const renderFormFields = () => (
    <View style={styles.formFields}>
      {currentSchema.map(field => {
        if (field === 'id' && !showEditModal) return null;
        
        return (
          <View key={field} style={styles.formGroup}>
            <Text style={styles.formLabel}>{field}</Text>
            <TextInput
              style={styles.formInput}
              value={String(formData[field] || '')}
              onChangeText={(text) => setFormData({ ...formData, [field]: text })}
              placeholder={`Enter ${field}`}
              editable={field !== 'id'}
            />
          </View>
        );
      })}
    </View>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ 
        title: 'Database Manager', 
        headerShown: true,
        headerRight: () => (
          <TouchableOpacity onPress={() => router.push('/superuser-tools' as any)} style={styles.headerButton}>
            <Text style={styles.headerButtonText}>Superuser Tools</Text>
          </TouchableOpacity>
        ),
      }} />

      <View style={styles.header}>
        <Text style={styles.title}>Database Management</Text>
        <Text style={styles.subtitle}>Full CRUD operations and bulk data management</Text>
        
        <View style={styles.databaseSourceRow}>
          <TouchableOpacity
            style={[styles.sourceOption, databaseSource === 'local' && styles.sourceOptionActive]}
            onPress={() => setDatabaseSource('local')}
          >
            <HardDrive size={20} color={databaseSource === 'local' ? Colors.primary : Colors.textSecondary} />
            <Text style={[styles.sourceLabel, databaseSource === 'local' && styles.sourceLabelActive]}>Local</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.sourceOption, databaseSource === 'firebase' && styles.sourceOptionActive, !isFirebaseEnabled && styles.sourceOptionDisabled]}
            onPress={() => {
              if (!isFirebaseEnabled) {
                Alert.alert('Firebase Not Configured', 'Please add Firebase credentials to enable cloud database access.');
                return;
              }
              setDatabaseSource('firebase');
            }}
          >
            <Cloud size={20} color={databaseSource === 'firebase' ? Colors.primary : Colors.textSecondary} />
            <Text style={[styles.sourceLabel, databaseSource === 'firebase' && styles.sourceLabelActive]}>Firebase {!isFirebaseEnabled && '(Not Configured)'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.collectionSelector}>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={selectedCollection}
            onValueChange={(value: Collection) => {
              setSelectedCollection(value);
              setSearchQuery('');
              setActiveFilters({});
            }}
            style={styles.picker}
          >
            {collections.map((col) => (
              <Picker.Item key={col.id} label={`${col.icon} ${col.name}`} value={col.id} />
            ))}
          </Picker>
        </View>
        <Text style={styles.collectionDescription}>
          {collections.find(c => c.id === selectedCollection)?.description}
        </Text>
      </View>

      <View style={styles.toolbar}>
        <View style={styles.searchBar}>
          <Search size={18} color={Colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search records..."
            placeholderTextColor={Colors.textSecondary}
          />
        </View>
        <View style={styles.toolbarActions}>
          <TouchableOpacity style={styles.toolbarButton} onPress={() => setShowFilterModal(true)}>
            <Filter size={18} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.toolbarButton} onPress={() => {
            setSearchQuery('');
            setActiveFilters({});
          }}>
            <RefreshCw size={18} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.stats}>
        <Text style={styles.statsText}>
          {currentData.length} records {searchQuery || Object.keys(activeFilters).length > 0 ? '(filtered)' : ''}
        </Text>
        {isSyncing && (
          <View style={styles.syncIndicator}>
            <Loader size={14} color={Colors.primary} />
            <Text style={styles.syncText}>Syncing...</Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <FlatList
          data={currentData}
          renderItem={renderRecordItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Database size={48} color={Colors.textSecondary} />
              <Text style={styles.emptyStateText}>No records found</Text>
              <Text style={styles.emptyStateSubtext}>Add records or import from CSV</Text>
            </View>
          }
        />
      </ScrollView>

      <View style={styles.bottomActions}>
        <View style={styles.actionRow}>
          <Button
            title="Add Record"
            onPress={() => {
              setFormData({});
              setShowAddModal(true);
            }}
            icon={<Plus size={18} color={Colors.surface} />}
            style={{ flex: 1 }}
          />
          <Button
            title="Import CSV"
            onPress={handleImportCSV}
            icon={<Upload size={18} color={Colors.surface} />}
            variant="outline"
            style={{ flex: 1 }}
            disabled={isLoading}
          />
        </View>
        <View style={styles.actionRow}>
          <Button
            title="Export CSV"
            onPress={handleExportCSV}
            icon={<Download size={18} color={Colors.surface} />}
            variant="outline"
            style={{ flex: 1 }}
          />
          <Button
            title="Sync to Firebase"
            onPress={handleSyncToFirebase}
            icon={<Cloud size={18} color={Colors.surface} />}
            style={{ flex: 1 }}
            disabled={isSyncing || databaseSource !== 'firebase' || !isFirebaseEnabled}
          />
        </View>
        <Button
          title="Export All to Firebase"
          onPress={() => router.push('/firebase-export' as any)}
          icon={<Upload size={18} color={Colors.surface} />}
          style={styles.actionButtonFull}
        />
        <Button
          title="Bulk Delete All"
          onPress={handleBulkDelete}
          icon={<Trash2 size={18} color={Colors.surface} />}
          variant="outline"
          style={[styles.actionButtonFull, { borderColor: Colors.danger }]}
        />
      </View>

      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add {selectedCollection} Record</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {renderFormFields()}
            </ScrollView>
            <View style={styles.modalFooter}>
              <Button title="Cancel" onPress={() => setShowAddModal(false)} variant="outline" style={{ flex: 1 }} />
              <Button title="Create" onPress={handleAddRecord} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showEditModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit {selectedCollection} Record</Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {renderFormFields()}
            </ScrollView>
            <View style={styles.modalFooter}>
              <Button title="Cancel" onPress={() => setShowEditModal(false)} variant="outline" style={{ flex: 1 }} />
              <Button title="Update" onPress={handleUpdateRecord} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showFilterModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Records</Text>
              <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {currentSchema.map(field => (
                <View key={field} style={styles.formGroup}>
                  <Text style={styles.formLabel}>{field}</Text>
                  <TextInput
                    style={styles.formInput}
                    value={String(activeFilters[field] || '')}
                    onChangeText={(text) => setActiveFilters({ ...activeFilters, [field]: text })}
                    placeholder={`Filter by ${field}`}
                  />
                </View>
              ))}
            </ScrollView>
            <View style={styles.modalFooter}>
              <Button 
                title="Clear All" 
                onPress={() => {
                  setActiveFilters({});
                  setShowFilterModal(false);
                }} 
                variant="outline" 
                style={{ flex: 1 }} 
              />
              <Button 
                title="Apply" 
                onPress={() => setShowFilterModal(false)} 
                style={{ flex: 1 }} 
              />
            </View>
          </View>
        </View>
      </Modal>

      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Processing...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  databaseSourceRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  sourceOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    padding: Spacing.md,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.outline,
  },
  sourceOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  sourceOptionDisabled: {
    opacity: 0.5,
  },
  sourceLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '600' as const,
  },
  sourceLabelActive: {
    color: Colors.primary,
  },
  collectionSelector: {
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  picker: {
    height: 50,
  },
  collectionDescription: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontStyle: 'italic' as const,
  },
  toolbar: {
    flexDirection: 'row',
    padding: Spacing.lg,
    gap: Spacing.md,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.muted,
    borderRadius: 8,
    paddingHorizontal: Spacing.md,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  toolbarActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  toolbarButton: {
    padding: Spacing.sm,
    backgroundColor: `${Colors.primary}20`,
    borderRadius: 6,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.muted,
  },
  statsText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600' as const,
  },
  syncIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  syncText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  recordCard: {
    marginBottom: Spacing.md,
    padding: Spacing.md,
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  recordId: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: Colors.primary,
  },
  recordActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  recordFields: {
    gap: Spacing.xs,
  },
  recordField: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
    width: 100,
  },
  fieldValue: {
    flex: 1,
    fontSize: 12,
    color: Colors.textPrimary,
  },
  emptyState: {
    padding: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  bottomActions: {
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
    gap: Spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionButtonFull: {
    width: '100%',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    width: '100%',
    maxHeight: '90%',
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
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  modalBody: {
    padding: Spacing.lg,
    maxHeight: 400,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  formFields: {
    gap: Spacing.md,
  },
  formGroup: {
    gap: Spacing.xs,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  formInput: {
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  accessDeniedText: {
    fontSize: 18,
    color: Colors.danger,
    fontWeight: '600' as const,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
  },
  loadingText: {
    fontSize: 16,
    color: Colors.surface,
    fontWeight: '600' as const,
  },
  headerButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  headerButtonText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600' as const,
  },
});

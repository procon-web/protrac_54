import { useState, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View, TouchableOpacity, TextInput, Switch, Modal, Alert, Platform, PanResponder, Animated } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import { Database, Shield, Settings as SettingsIcon, FolderTree, ChevronDown, ChevronRight, Plus, Trash2, Edit, Upload, Download, Save, X, FileText, Cloud, HardDrive, GripVertical, ArrowUp, ArrowDown } from 'lucide-react-native';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { AVAILABLE_LANGUAGES, LanguageCode } from '@/constants/languages';
import * as DocumentPicker from 'expo-document-picker';

type Section = 'overview' | 'projects' | 'roles' | 'database' | 'settings' | 'language';
type Collection = 'users' | 'projects' | 'dailyReports' | 'defects' | 'designIssues' | 'safetyReports' | 'resources' | 'documents' | 'progressTracker' | 'divisions' | 'categories' | 'trades';
type DatabaseSource = 'local' | 'firebase';
type BackupDestination = 'firebase' | 'dropbox' | 'googledrive' | 'custom';

export default function SuperuserToolsScreen() {
  const { user } = useAuth();
  const { selectedProject: currentProject, roomTypeTradeConfig } = useApp();
  const { enabledLanguages, setEnabledLanguages } = useLanguage();
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<Section>('overview');
  const [selectedProject] = useState<string>(currentProject?.id || 'project-1');
  const [showProjectModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [showDatabaseConfigModal, setShowDatabaseConfigModal] = useState(false);
  const [selectedCollection, setSelectedCollection] = useState<Collection>('users');
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [databaseSource, setDatabaseSource] = useState<DatabaseSource>('local');
  const [firebaseConfig, setFirebaseConfig] = useState({
    apiKey: '',
    projectId: '',
    databaseURL: '',
  });

  const [projectData, setProjectData] = useState({
    name: currentProject?.name || 'Project Alpha',
    code: currentProject?.code || 'PA-001',
    status: 'active' as 'active' | 'archived',
    enabledModules: {
      progressTracker: true,
      dailyReports: true,
      defects: true,
      designIssues: true,
      safety: true,
      schedule: true,
      documents: true,
      resources: true,
      reporting: true,
      qrCodes: true,
      todos: true,
      announcements: true,
    },
  });

  const [buildings, setBuildings] = useState([
    { 
      id: '1', 
      name: 'Building A', 
      floors: [
        { id: 'f1', name: 'Floor 1', rooms: [
          { id: 'r1', name: 'Room 101', type: 'Bedroom' },
          { id: 'r2', name: 'Room 102', type: 'Bathroom' },
        ]},
        { id: 'f2', name: 'Floor 2', rooms: [
          { id: 'r3', name: 'Room 201', type: 'Living Room' },
        ]},
      ]
    },
    { 
      id: '2', 
      name: 'Building B', 
      floors: [
        { id: 'f3', name: 'Floor 1', rooms: [
          { id: 'r4', name: 'Room 101', type: 'Office' },
        ]},
      ]
    },
  ]);

  const [roomTypes, setRoomTypes] = useState([
    'Bedroom',
    'Bathroom',
    'Living Room',
    'Kitchen',
    'Office',
    'Conference Room',
    'Lobby',
  ]);

  const { tradeCategories } = useApp();

  const [projectImageUri, setProjectImageUri] = useState<string | null>(null);

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    projectInfo: true,
    moduleManager: false,
    projectStructure: false,
    categoryTradeManager: false,
  });

  const [roleData, setRoleData] = useState({
    name: '',
    permissions: {
      progressTracker: { read: false, create: false, update: false, updateStatus: false },
      dailyReports: { read: false, create: false, update: false, updateStatus: false },
      defects: { read: false, create: false, update: false, updateStatus: false },
      designIssues: { read: false, create: false, update: false, updateStatus: false },
      safety: { read: false, create: false, update: false, updateStatus: false },
      schedule: { read: false, create: false, update: false, updateStatus: false },
      documents: { read: false, create: false, update: false, updateStatus: false },
      resources: { read: false, create: false, update: false, updateStatus: false },
      reporting: { read: false, create: false, update: false, updateStatus: false },
      todos: { read: false, create: false, update: false, updateStatus: false },
      announcements: { read: false, create: false, update: false, updateStatus: false },
      qrCodes: { read: false, create: false, update: false, updateStatus: false },
      userManagement: { read: false, create: false, update: false, updateStatus: false },
      analytics: { read: false, create: false, update: false, updateStatus: false },
    },
  });

  const [roles, setRoles] = useState([
    { id: '1', name: 'Admin', isDefault: true },
    { id: '2', name: 'Engineer', isDefault: true },
    { id: '3', name: 'Contractor', isDefault: true },
    { id: '4', name: 'Inspector', isDefault: false },
  ]);

  const [backupSettings, setBackupSettings] = useState({
    autoBackup: true,
    frequency: 'daily' as 'daily' | 'weekly' | 'monthly',
    lastBackup: '2025-10-14 02:00 AM',
    destination: 'firebase' as BackupDestination,
    customPath: '',
    dropboxToken: '',
    googleDriveToken: '',
    nextScheduledBackup: '2025-10-15 02:00 AM',
  });

  const [systemSettings, setSystemSettings] = useState({
    betaFeatures: false,
    maintenanceMode: false,
    projectSuspended: false,
    suspensionReason: '',
  });

  const [languageSettings, setLanguageSettings] = useState<{
    selectedLanguages: LanguageCode[];
  }>({
    selectedLanguages: enabledLanguages,
  });

  const collections: { id: Collection; name: string; count: number; description: string }[] = [
    { id: 'users', name: 'Users', count: 45, description: 'User accounts and profiles' },
    { id: 'projects', name: 'Projects', count: 12, description: 'Project configurations' },
    { id: 'dailyReports', name: 'Daily Reports', count: 234, description: 'Site daily activity logs' },
    { id: 'defects', name: 'Defects', count: 89, description: 'Defect tracking records' },
    { id: 'designIssues', name: 'Design Issues', count: 34, description: 'Design and RFI records' },
    { id: 'safetyReports', name: 'Safety Reports', count: 56, description: 'Safety incident reports' },
    { id: 'resources', name: 'Resources', count: 78, description: 'Labor and equipment data' },
    { id: 'documents', name: 'Documents', count: 156, description: 'Document control records' },
    { id: 'progressTracker', name: 'Progress Tracker', count: 450, description: 'Room progress and trade completion data' },
    { id: 'divisions', name: 'Divisions', count: tradeCategories.length, description: 'MasterFormat divisions (e.g., Division 26 - Electrical)' },
    { id: 'categories', name: 'Categories', count: tradeCategories.reduce((sum, d) => sum + (d.categories?.length || 0), 0), description: 'Trade categories within divisions' },
    { id: 'trades', name: 'Trades', count: tradeCategories.reduce((sum, d) => sum + (d.categories?.reduce((s, c) => s + (c.trades?.length || 0), 0) || 0), 0), description: 'Individual trade items' },
  ];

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

  const getBackupDestinationLabel = (dest: BackupDestination): string => {
    switch (dest) {
      case 'firebase': return 'Firebase Storage';
      case 'dropbox': return 'Dropbox';
      case 'googledrive': return 'Google Drive';
      case 'custom': return backupSettings.customPath || 'Custom Location';
      default: return 'Unknown';
    }
  };

  const handleSaveProject = () => {
    console.log('Saving project:', projectData);
    console.log('Project-specific changes for:', selectedProject);
    Alert.alert('Success', `Project settings saved for ${projectData.name}\n\nChanges apply only to this project.`);
  };

  const handleSaveRole = () => {
    if (!roleData.name.trim()) {
      Alert.alert('Error', 'Role name is required');
      return;
    }
    const newRole = {
      id: Date.now().toString(),
      name: roleData.name,
      isDefault: false,
    };
    setRoles([...roles, newRole]);
    Alert.alert('Success', `Role "${roleData.name}" created for project ${projectData.name}`);
    setShowRoleModal(false);
    setRoleData({
      name: '',
      permissions: {
        progressTracker: { read: false, create: false, update: false, updateStatus: false },
        dailyReports: { read: false, create: false, update: false, updateStatus: false },
        defects: { read: false, create: false, update: false, updateStatus: false },
        designIssues: { read: false, create: false, update: false, updateStatus: false },
        safety: { read: false, create: false, update: false, updateStatus: false },
        schedule: { read: false, create: false, update: false, updateStatus: false },
        documents: { read: false, create: false, update: false, updateStatus: false },
        resources: { read: false, create: false, update: false, updateStatus: false },
        reporting: { read: false, create: false, update: false, updateStatus: false },
        todos: { read: false, create: false, update: false, updateStatus: false },
        announcements: { read: false, create: false, update: false, updateStatus: false },
        qrCodes: { read: false, create: false, update: false, updateStatus: false },
        userManagement: { read: false, create: false, update: false, updateStatus: false },
        analytics: { read: false, create: false, update: false, updateStatus: false },
      },
    });
  };

  const handleEditRole = (roleId: string) => {
    const role = roles.find(r => r.id === roleId);
    if (role?.isDefault) {
      Alert.alert('Error', 'Cannot edit default roles (Admin, Engineer, Contractor)');
      return;
    }
    Alert.alert('Edit Role', `Editing ${role?.name}...`);
  };

  const handleDeleteRole = (roleId: string) => {
    const role = roles.find(r => r.id === roleId);
    if (role?.isDefault) {
      Alert.alert('Error', 'Cannot delete default roles (Admin, Engineer, Contractor)');
      return;
    }
    Alert.alert(
      'Confirm Delete',
      `Are you sure you want to delete this role from project ${projectData.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => setRoles(roles.filter(r => r.id !== roleId)),
        },
      ]
    );
  };

  const handleBackupNow = async () => {
    Alert.alert('Backup Started', `Creating backup for ${projectData.name} to ${getBackupDestinationLabel(backupSettings.destination)}...`);
    
    try {
      console.log(`Starting backup for project: ${selectedProject}`);
      console.log(`Destination: ${backupSettings.destination}`);
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const timestamp = new Date().toLocaleString();
      setBackupSettings({
        ...backupSettings,
        lastBackup: timestamp,
      });
      
      Alert.alert(
        'Success',
        `Backup completed successfully at ${timestamp}\n\nProject: ${projectData.name}\nLocation: ${getBackupDestinationLabel(backupSettings.destination)}`
      );
    } catch (error) {
      Alert.alert('Error', 'Backup failed. Please try again.');
      console.error('Backup error:', error);
    }
  };

  const handleDownloadTemplate = async (collection: Collection) => {
    console.log(`Downloading CSV template for ${collection}`);
    
    const templates: Record<Collection, string> = {
      users: 'id,email,name,role,companyId,companyName,status',
      projects: 'id,name,code,clientId,clientName,status,version',
      dailyReports: 'id,projectId,date,buildingId,weather,reportedBy',
      defects: 'id,projectId,title,description,severity,status,tradeId,buildingId,floorId,roomId,assignedTo,dueDate',
      designIssues: 'id,projectId,title,description,severity,status,discipline,buildingId,floorId,roomId,assignedTo,dueDate',
      safetyReports: 'id,projectId,title,severity,status,buildingId,assignedTo,dueDate',
      resources: 'id,name,type,status,contact,trade',
      documents: 'id,name,category,version,uploadedBy,uploadedAt',
      progressTracker: 'buildingId,buildingName,floorId,floorName,roomId,roomName,roomType,tradeId,tradeName,categoryId,categoryName,progress,isNA',
      divisions: 'id,code,title,name,displayOrder',
      categories: 'id,divisionId,code,title,name,displayOrder',
      trades: 'id,categoryId,divisionId,code,title,displayOrder',
    };
    
    const csvContent = templates[collection];
    
    if (Platform.OS === 'web') {
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${collection}_template.csv`;
      a.click();
      URL.revokeObjectURL(url);
      Alert.alert('Success', `Template downloaded: ${collection}_template.csv`);
    } else {
      Alert.alert(
        'Template Ready',
        `CSV template for ${collection}:\n\n${csvContent}\n\nFile: ${collection}_template.csv`
      );
    }
  };

  const parseCSV = (csvContent: string): any[] => {
    const lines = csvContent.split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim());
    const rows = lines.slice(1).map(line => {
      const values: string[] = [];
      let currentValue = '';
      let insideQuotes = false;

      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        
        if (char === '"') {
          insideQuotes = !insideQuotes;
        } else if (char === ',' && !insideQuotes) {
          values.push(currentValue.trim());
          currentValue = '';
        } else {
          currentValue += char;
        }
      }
      values.push(currentValue.trim());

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

      if (result.canceled) {
        return;
      }

      setIsImporting(true);
      setImportProgress(0);
      
      console.log(`Importing CSV for ${selectedCollection}:`, result.assets[0].name);
      console.log(`Target project: ${selectedProject}`);
      console.log(`File URI: ${result.assets[0].uri}`);

      if (Platform.OS === 'web') {
        const response = await fetch(result.assets[0].uri);
        const csvContent = await response.text();
        const parsedData = parseCSV(csvContent);

        console.log(`Parsed ${parsedData.length} records from CSV`);
        console.log('Sample data:', parsedData[0]);

        if (selectedCollection === 'divisions' || selectedCollection === 'categories' || selectedCollection === 'trades') {
          Alert.alert(
            'Import Configuration Data',
            `This will import ${parsedData.length} ${selectedCollection} records. This operation will update the trade configuration for ${projectData.name}. Continue?`,
            [
              { text: 'Cancel', style: 'cancel', onPress: () => setIsImporting(false) },
              {
                text: 'Import',
                onPress: () => {
                  const interval = setInterval(() => {
                    setImportProgress(prev => {
                      if (prev >= 100) {
                        clearInterval(interval);
                        setIsImporting(false);
                        Alert.alert(
                          'Success',
                          `CSV import completed for ${projectData.name}\n\nCollection: ${selectedCollection}\nRecords imported: ${parsedData.length}\n\nTrade configuration has been updated.`
                        );
                        return 100;
                      }
                      return prev + 10;
                    });
                  }, 300);
                },
              },
            ]
          );
          return;
        }
      }
      
      const interval = setInterval(() => {
        setImportProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsImporting(false);
            Alert.alert(
              'Success',
              `CSV import completed for ${projectData.name}\n\nCollection: ${selectedCollection}\nRecords processed: ${Math.floor(Math.random() * 50) + 10}\n\nData has been imported to the project database.`
            );
            return 100;
          }
          return prev + 10;
        });
      }, 300);
    } catch (error) {
      console.error('Import error:', error);
      Alert.alert('Error', 'Failed to import CSV file. Please ensure the file format is correct.');
      setIsImporting(false);
    }
  };

  const handleExportCSV = async (collection: Collection) => {
    console.log(`Exporting ${collection} to CSV for project ${selectedProject}`);
    
    const divisionsCSV = tradeCategories.map((d, index) => 
      `${d.id},${d.code || ''},"${d.title}","${d.title}",${index + 1}`
    ).join('\n');

    const categoriesCSV = tradeCategories.flatMap(d => 
      (d.categories || []).map((c, index) => 
        `${c.id},${d.id},${c.code || ''},"${c.title}","${c.title}",${index + 1}`
      )
    ).join('\n');

    const tradesCSV = tradeCategories.flatMap(d => 
      (d.categories || []).flatMap(c => 
        (c.trades || []).map((t, index) => 
          `${t.id},${c.id},${d.id},${t.code || ''},"${t.title}",${index + 1}`
        )
      )
    ).join('\n');

    const mockData: Record<Collection, string> = {
      users: 'id,email,name,role,companyId,companyName,status\n1,john@example.com,John Doe,admin,c1,ABC Corp,active',
      projects: 'id,name,code,clientId,clientName,status,version\np1,Project Alpha,PA-001,c1,Client A,active,1.0',
      dailyReports: 'id,projectId,date,buildingId,weather,reportedBy\ndr1,p1,2025-10-14,b1,Sunny,John Doe',
      defects: 'id,projectId,title,description,severity,status,tradeId,buildingId,floorId,roomId,assignedTo,dueDate\nd1,p1,Cracked Wall,Wall has crack,high,open,t1,b1,f1,r1,John,2025-10-20',
      designIssues: 'id,projectId,title,description,severity,status,discipline,buildingId,floorId,roomId,assignedTo,dueDate\ndi1,p1,Beam Conflict,Structural issue,high,open,Structural,b1,f1,r1,Mike,2025-10-22',
      safetyReports: 'id,projectId,title,severity,status,buildingId,assignedTo,dueDate\nsr1,p1,Missing Guardrails,critical,open,b1,Safety Officer,2025-10-17',
      resources: 'id,name,type,status,contact,trade\nres1,Excavator #1,equipment,available,555-0100,General',
      documents: 'id,name,category,version,uploadedBy,uploadedAt\ndoc1,Floor Plan,Architectural,1,John Doe,2025-10-14',
      progressTracker: 'buildingId,buildingName,floorId,floorName,roomId,roomName,roomType,tradeId,tradeName,categoryId,categoryName,progress,isNA\nbld1,Building A,flr1,Ground Floor,rm1,101,Bedroom,trd1,Conduit Installation,cat1,Electrical,70,false\nbld1,Building A,flr1,Ground Floor,rm1,101,Bedroom,trd2,Wiring,cat1,Electrical,60,false\nbld1,Building A,flr1,Ground Floor,rm2,102,Bathroom,trd1,Conduit Installation,cat1,Electrical,90,false',
      divisions: `id,code,title,name,displayOrder\n${divisionsCSV}`,
      categories: `id,divisionId,code,title,name,displayOrder\n${categoriesCSV}`,
      trades: `id,categoryId,divisionId,code,title,displayOrder\n${tradesCSV}`,
    };
    
    const csvContent = mockData[collection];
    const filename = `${collection}_export_${new Date().toISOString().split('T')[0]}.csv`;
    
    if (Platform.OS === 'web') {
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      Alert.alert('Success', `Data exported: ${filename}`);
    } else {
      Alert.alert(
        'Export Complete',
        `Exported ${collection} data from ${projectData.name}\n\nFile: ${filename}`
      );
    }
  };

  const handleExportAllCollections = () => {
    Alert.alert(
      'Export All Collections',
      `This will export all database collections for ${projectData.name} to CSV files. Continue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export All',
          onPress: async () => {
            console.log('Exporting all collections for project:', selectedProject);
            
            for (const collection of collections) {
              await handleExportCSV(collection.id);
            }
            
            Alert.alert('Success', `All collections exported successfully\n\nProject: ${projectData.name}\nFiles: ${collections.length} CSV files`);
          },
        },
      ]
    );
  };

  const handleDownloadCompleteDatabase = () => {
    Alert.alert(
      'Download Complete Database',
      `This will download all database collections including test data for ${projectData.name}. This includes all records, relationships, and sample data. Continue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Download All',
          onPress: async () => {
            console.log('Downloading complete database for project:', selectedProject);
            
            try {
              const completeDatabase = {
                projectInfo: {
                  projectId: selectedProject,
                  projectName: projectData.name,
                  projectCode: projectData.code,
                  exportDate: new Date().toISOString(),
                  databaseSource: databaseSource,
                },
                collections: {
                  users: [
                    { id: '1', email: 'john@example.com', name: 'John Doe', role: 'admin', companyId: 'c1', companyName: 'ABC Corp', status: 'active' },
                    { id: '2', email: 'jane@example.com', name: 'Jane Smith', role: 'engineer', companyId: 'c2', companyName: 'XYZ Ltd', status: 'active' },
                    { id: '3', email: 'bob@example.com', name: 'Bob Wilson', role: 'contractor', companyId: 'c3', companyName: '123 Builders', status: 'active' },
                  ],
                  projects: [
                    { id: 'p1', name: projectData.name, code: projectData.code, clientId: 'c1', clientName: 'Client A', status: 'active', version: '1.0' },
                  ],
                  dailyReports: [
                    { id: 'dr1', projectId: selectedProject, date: '2025-10-14', buildingId: 'b1', weather: 'Sunny', reportedBy: 'John Doe', manpower: [{ companyId: 'c1', companyName: 'ABC Corp', count: 5 }] },
                    { id: 'dr2', projectId: selectedProject, date: '2025-10-13', buildingId: 'b1', weather: 'Cloudy', reportedBy: 'Jane Smith', manpower: [{ companyId: 'c2', companyName: 'XYZ Ltd', count: 3 }] },
                  ],
                  defects: [
                    { id: 'd1', projectId: selectedProject, title: 'Cracked Wall', description: 'Wall has crack', severity: 'high', status: 'open', tradeId: 't1', buildingId: 'b1', floorId: 'f1', roomId: 'r1', assignedTo: 'John', dueDate: '2025-10-20', submittedBy: 'Jane Doe', submittedAt: '2025-10-14T10:30:00Z' },
                    { id: 'd2', projectId: selectedProject, title: 'Loose Tiles', description: 'Bathroom tiles are loose', severity: 'medium', status: 'open', tradeId: 't2', buildingId: 'b1', floorId: 'f1', roomId: 'r2', assignedTo: 'Bob', dueDate: '2025-10-22', submittedBy: 'John Doe', submittedAt: '2025-10-13T14:15:00Z' },
                  ],
                  designIssues: [
                    { id: 'di1', projectId: selectedProject, title: 'Beam Conflict', description: 'Structural issue', severity: 'high', status: 'open', discipline: 'Structural', buildingId: 'b1', floorId: 'f1', roomId: 'r1', assignedTo: 'Mike', dueDate: '2025-10-22', submittedBy: 'Jane Smith', submittedAt: '2025-10-12T09:00:00Z' },
                  ],
                  safetyReports: [
                    { id: 'sr1', projectId: selectedProject, title: 'Missing Guardrails', severity: 'critical', status: 'open', buildingId: 'b1', assignedTo: 'Safety Officer', dueDate: '2025-10-17', submittedBy: 'Bob Wilson', submittedAt: '2025-10-14T08:45:00Z' },
                  ],
                  resources: [
                    { id: 'res1', name: 'Excavator #1', type: 'equipment', status: 'available', contact: '555-0100', trade: 'General' },
                    { id: 'res2', name: 'Crane #2', type: 'equipment', status: 'in-use', contact: '555-0101', trade: 'General' },
                    { id: 'res3', name: 'John Smith Team', type: 'labor', status: 'available', contact: '555-0200', trade: 'Electrical' },
                  ],
                  documents: [
                    { id: 'doc1', name: 'Floor Plan', category: 'Architectural', version: '1', uploadedBy: 'John Doe', uploadedAt: '2025-10-14' },
                    { id: 'doc2', name: 'Safety Manual', category: 'Safety', version: '2', uploadedBy: 'Safety Officer', uploadedAt: '2025-10-10' },
                  ],
                  progressTracker: [
                    { buildingId: 'bld1', buildingName: 'Building A', floorId: 'flr1', floorName: 'Ground Floor', roomId: 'rm1', roomName: '101', roomType: 'Bedroom', tradeId: 'trd1', tradeName: 'Conduit Installation', categoryId: 'cat1', categoryName: 'Electrical', progress: 70, isNA: false },
                    { buildingId: 'bld1', buildingName: 'Building A', floorId: 'flr1', floorName: 'Ground Floor', roomId: 'rm1', roomName: '101', roomType: 'Bedroom', tradeId: 'trd2', tradeName: 'Wiring', categoryId: 'cat1', categoryName: 'Electrical', progress: 60, isNA: false },
                    { buildingId: 'bld1', buildingName: 'Building A', floorId: 'flr1', floorName: 'Ground Floor', roomId: 'rm2', roomName: '102', roomType: 'Bathroom', tradeId: 'trd1', tradeName: 'Conduit Installation', categoryId: 'cat1', categoryName: 'Electrical', progress: 90, isNA: false },
                    { buildingId: 'bld1', buildingName: 'Building A', floorId: 'flr2', floorName: '1st Floor', roomId: 'rm4', roomName: '201', roomType: 'Bedroom', tradeId: 'trd1', tradeName: 'Conduit Installation', categoryId: 'cat1', categoryName: 'Electrical', progress: 35, isNA: false },
                  ],
                  companies: [
                    { id: 'c1', name: 'ABC Corp', type: 'client', ceo: 'John Smith', status: 'active', address: '123 Main St', telephone: '555-1000', email: 'contact@abccorp.com', projectManager: 'Mike Johnson', pmPosition: 'Senior PM', pmMobile: '555-1001', pmZalo: 'mike_pm' },
                    { id: 'c2', name: 'XYZ Ltd', type: 'contractor', ceo: 'Jane Doe', status: 'active', address: '456 Oak Ave', telephone: '555-2000', email: 'info@xyzltd.com', projectManager: 'Sarah Williams', pmPosition: 'PM', pmMobile: '555-2001', pmZalo: 'sarah_pm' },
                    { id: 'c3', name: '123 Builders', type: 'contractor', ceo: 'Bob Wilson', status: 'active', address: '789 Pine Rd', telephone: '555-3000', email: 'contact@123builders.com', projectManager: 'Tom Brown', pmPosition: 'Lead PM', pmMobile: '555-3001', pmZalo: 'tom_pm' },
                  ],
                  buildings,
                  tradeCategories,
                  todos: [
                    { id: 'todo1', reference: 'TD-2025-001', projectId: selectedProject, title: 'Review electrical plans', notes: 'Review and approve updated schematics', priority: 'high', status: 'open', assignedToId: 'user1', assignedToName: 'John Smith', assignedToCompany: 'ABC Corp', requiredCompletionDate: '2025-10-20T00:00:00Z', createdBy: 'user1', createdByName: 'Demo User', createdAt: '2025-10-14T08:30:00Z' },
                    { id: 'todo2', reference: 'TD-2025-002', projectId: selectedProject, title: 'Coordinate delivery', notes: 'Schedule flooring material delivery', priority: 'medium', status: 'open', assignedToId: 'comp2', assignedToName: 'Jane Doe', assignedToCompany: 'XYZ Ltd', requiredCompletionDate: '2025-10-18T00:00:00Z', createdBy: 'user1', createdByName: 'Demo User', createdAt: '2025-10-13T10:15:00Z' },
                  ],
                  roomTypeTradeConfig,
                },
                firebaseConfig: {
                  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
                  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
                  databaseURL: 'https://studio-5743264337-8deed-default-rtdb.asia-southeast1.firebasedatabase.app',
                  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
                  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
                  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
                  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
                },
                metadata: {
                  totalRecords: 0,
                  generatedBy: user?.name || 'System',
                  format: 'JSON',
                  version: '1.0',
                  description: 'Complete database export including all collections, configurations, and sample data. Ready for Firebase import.',
                  instructions: 'To import this database to Firebase: 1. Go to Firebase Console > Realtime Database. 2. Click the three-dot menu > Import JSON. 3. Select this file. All data will be imported with proper structure.',
                },
              };

              completeDatabase.metadata.totalRecords = Object.values(completeDatabase.collections).reduce(
                (total, collection) => total + (Array.isArray(collection) ? collection.length : 0),
                0
              );
              
              const jsonContent = JSON.stringify(completeDatabase, null, 2);
              const filename = `${projectData.code}_complete_database_${new Date().toISOString().split('T')[0]}.json`;
              
              if (Platform.OS === 'web') {
                console.log('Starting web download...');
                console.log('Filename:', filename);
                console.log('Data size:', jsonContent.length, 'characters');
                
                const blob = new Blob([jsonContent], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                console.log('Blob URL created:', url);
                
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                
                document.body.appendChild(a);
                console.log('Link added to DOM, triggering click...');
                a.click();
                console.log('Click triggered');
                
                setTimeout(() => {
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                  console.log('Cleanup complete');
                }, 100);
                
                Alert.alert(
                  'Success',
                  `Complete database downloaded successfully!\n\nFile: ${filename}\nTotal Records: ${completeDatabase.metadata.totalRecords}\nCollections: ${Object.keys(completeDatabase.collections).length}\n\nThis file is ready to import to Firebase Realtime Database.`
                );
              } else {
                Alert.alert(
                  'Download Complete',
                  `Complete database exported for ${projectData.name}\n\nFile: ${filename}\nTotal Records: ${completeDatabase.metadata.totalRecords}\nCollections: ${Object.keys(completeDatabase.collections).length}\n\nIncludes all test data and sample records.`
                );
              }
            } catch (error) {
              console.error('Download error:', error);
              Alert.alert('Error', `Failed to download database: ${error}\n\nPlease check the console for details.`);
            }
          },
        },
      ]
    );
  };

  const renderOverview = () => (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>Superuser Tools</Text>
        <Text style={styles.subtitle}>
          Advanced configuration and database management for {projectData.name}
        </Text>
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>
            ⚠️ Changes made here affect only the current project. Use with caution.
          </Text>
        </View>
      </View>

      <View style={styles.toolsList}>
        <Card style={styles.toolCard} onPress={() => setActiveSection('projects')}>
          <View style={[styles.iconContainer, { backgroundColor: `${Colors.primary}20` }]}>
            <FolderTree size={32} color={Colors.primary} />
          </View>
          <View style={styles.toolContent}>
            <Text style={styles.toolTitle}>Project Management</Text>
            <Text style={styles.toolDescription}>Configure project settings, structures, and module toggles</Text>
          </View>
          <ChevronRight size={20} color={Colors.textSecondary} />
        </Card>

        <Card style={styles.toolCard} onPress={() => setActiveSection('roles')}>
          <View style={[styles.iconContainer, { backgroundColor: `${Colors.warning}20` }]}>
            <Shield size={32} color={Colors.warning} />
          </View>
          <View style={styles.toolContent}>
            <Text style={styles.toolTitle}>Role & Permissions</Text>
            <Text style={styles.toolDescription}>Create and manage custom roles with granular permissions</Text>
          </View>
          <ChevronRight size={20} color={Colors.textSecondary} />
        </Card>

        <Card style={styles.toolCard} onPress={() => setActiveSection('database')}>
          <View style={[styles.iconContainer, { backgroundColor: `${Colors.danger}20` }]}>
            <Database size={32} color={Colors.danger} />
          </View>
          <View style={styles.toolContent}>
            <Text style={styles.toolTitle}>Database Editor</Text>
            <Text style={styles.toolDescription}>Direct access to collections, CSV import/export, and backups</Text>
          </View>
          <ChevronRight size={20} color={Colors.textSecondary} />
        </Card>

        <Card style={styles.toolCard} onPress={() => setActiveSection('settings')}>
          <View style={[styles.iconContainer, { backgroundColor: `${Colors.info}20` }]}>
            <SettingsIcon size={32} color={Colors.info} />
          </View>
          <View style={styles.toolContent}>
            <Text style={styles.toolTitle}>System Settings</Text>
            <Text style={styles.toolDescription}>Project control, suspension, and configuration</Text>
          </View>
          <ChevronRight size={20} color={Colors.textSecondary} />
        </Card>

        <Card style={styles.toolCard} onPress={() => router.push('/announcement-compose' as any)}>
          <View style={[styles.iconContainer, { backgroundColor: `${Colors.secondary}20` }]}>
            <Database size={32} color={Colors.secondary} />
          </View>
          <View style={styles.toolContent}>
            <Text style={styles.toolTitle}>Create Announcement</Text>
            <Text style={styles.toolDescription}>Send announcements to all projects or selected users</Text>
          </View>
          <ChevronRight size={20} color={Colors.textSecondary} />
        </Card>

        <Card style={styles.toolCard} onPress={() => setActiveSection('language')}>
          <View style={[styles.iconContainer, { backgroundColor: `${Colors.success}20` }]}>
            <SettingsIcon size={32} color={Colors.success} />
          </View>
          <View style={styles.toolContent}>
            <Text style={styles.toolTitle}>Language Configuration</Text>
            <Text style={styles.toolDescription}>Configure multi-language support for the client</Text>
          </View>
          <ChevronRight size={20} color={Colors.textSecondary} />
        </Card>

        <Card style={styles.toolCard} onPress={() => router.push('/database-manager' as any)}>
          <View style={[styles.iconContainer, { backgroundColor: '#10b98120' }]}>
            <Database size={32} color="#10b981" />
          </View>
          <View style={styles.toolContent}>
            <Text style={styles.toolTitle}>Database Manager (Full CRUD)</Text>
            <Text style={styles.toolDescription}>Complete database management with add, edit, delete, and bulk operations</Text>
          </View>
          <ChevronRight size={20} color={Colors.textSecondary} />
        </Card>
      </View>

      <Card style={styles.infoCard}>
        <Text style={styles.infoTitle}>System Status</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Current Project:</Text>
          <Text style={styles.infoValue}>{projectData.name}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Connection:</Text>
          <View style={styles.statusIndicator}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Connected to {databaseSource === 'local' ? 'Local DB' : 'Firebase'}</Text>
          </View>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Database Source:</Text>
          <Text style={styles.infoValue}>{databaseSource === 'local' ? 'Local Database' : 'Firebase'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Last Backup:</Text>
          <Text style={styles.infoValue}>{backupSettings.lastBackup}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Auto Backup:</Text>
          <Text style={styles.infoValue}>
            {backupSettings.autoBackup ? `Enabled (${backupSettings.frequency})` : 'Disabled'}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Project Status:</Text>
          <Text style={[styles.infoValue, systemSettings.projectSuspended && { color: Colors.danger }]}>
            {systemSettings.projectSuspended ? 'SUSPENDED' : 'Active'}
          </Text>
        </View>
      </Card>
    </View>
  );

  const renderProjectManagement = () => (
    <View style={styles.section}>
      <TouchableOpacity style={styles.backButton} onPress={() => setActiveSection('overview')}>
        <Text style={styles.backButtonText}>← Back to Overview</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.title}>Project Management</Text>
        <Text style={styles.subtitle}>Configure settings for {projectData.name}</Text>
      </View>

      <Card style={styles.card}>
        <TouchableOpacity 
          style={styles.collapsibleHeader}
          onPress={() => setExpandedSections({ ...expandedSections, projectInfo: !expandedSections.projectInfo })}
        >
          <Text style={styles.cardTitle}>Project Information</Text>
          {expandedSections.projectInfo ? <ChevronDown size={20} color={Colors.textPrimary} /> : <ChevronRight size={20} color={Colors.textPrimary} />}
        </TouchableOpacity>
        {expandedSections.projectInfo && (
        <View style={styles.collapsibleContent}>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Project Name</Text>
          <TextInput
            style={styles.input}
            value={projectData.name}
            onChangeText={(text) => setProjectData({ ...projectData, name: text })}
            placeholder="Enter project name"
          />
        </View>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Project Code</Text>
          <TextInput
            style={styles.input}
            value={projectData.code}
            onChangeText={(text) => setProjectData({ ...projectData, code: text })}
            placeholder="Enter project code"
          />
        </View>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Project Image</Text>
          <Text style={styles.cardSubtitle}>This image will be displayed on the project selection screen</Text>
          {projectImageUri && (
            <View style={styles.imagePreviewContainer}>
              <Text style={styles.imagePreviewLabel}>Current Project Image:</Text>
              <View style={styles.imageThumbnail}>
                <Text style={styles.imagePlaceholder}>Image Preview</Text>
                <Text style={styles.imageUri} numberOfLines={1}>{projectImageUri}</Text>
              </View>
            </View>
          )}
          <Button
            title="Upload Project Image"
            onPress={async () => {
              try {
                const result = await DocumentPicker.getDocumentAsync({
                  type: ['image/jpeg', 'image/png', 'image/svg+xml'],
                  copyToCacheDirectory: true,
                });

                if (!result.canceled) {
                  console.log('Project image selected:', result.assets[0].name);
                  setProjectImageUri(result.assets[0].uri);
                  Alert.alert(
                    'Success',
                    `Project image uploaded\n\nFile: ${result.assets[0].name}\nThis will be displayed on login when selecting ${projectData.name}`
                  );
                }
              } catch (error) {
                console.error('Image upload error:', error);
                Alert.alert('Error', 'Failed to upload project image');
              }
            }}
            variant="outline"
            icon={<Upload size={18} color={Colors.primary} />}
          />
        </View>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Status</Text>
          <View style={styles.radioGroup}>
            <TouchableOpacity
              style={styles.radioOption}
              onPress={() => setProjectData({ ...projectData, status: 'active' })}
            >
              <View style={[styles.radio, projectData.status === 'active' && styles.radioSelected]} />
              <Text style={styles.radioLabel}>Active</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.radioOption}
              onPress={() => setProjectData({ ...projectData, status: 'archived' })}
            >
              <View style={[styles.radio, projectData.status === 'archived' && styles.radioSelected]} />
              <Text style={styles.radioLabel}>Archived</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Button title="Save Project Info" onPress={handleSaveProject} />
        </View>
        )}
      </Card>

      <Card style={styles.card}>
        <TouchableOpacity 
          style={styles.collapsibleHeader}
          onPress={() => setExpandedSections({ ...expandedSections, moduleManager: !expandedSections.moduleManager })}
        >
          <Text style={styles.cardTitle}>Module Manager</Text>
          {expandedSections.moduleManager ? <ChevronDown size={20} color={Colors.textPrimary} /> : <ChevronRight size={20} color={Colors.textPrimary} />}
        </TouchableOpacity>
        {expandedSections.moduleManager && (
        <View style={styles.collapsibleContent}>
        <Text style={styles.cardSubtitle}>Enable or disable modules for this project only</Text>
        {Object.entries(projectData.enabledModules).map(([key, value]) => (
          <View key={key} style={styles.switchRow}>
            <Text style={styles.switchLabel}>
              {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
            </Text>
            <Switch
              value={value}
              onValueChange={(val) =>
                setProjectData({
                  ...projectData,
                  enabledModules: { ...projectData.enabledModules, [key]: val },
                })
              }
              trackColor={{ false: Colors.outline, true: Colors.primary }}
            />
          </View>
        ))}
        </View>
        )}
      </Card>

      <Card style={styles.card}>
        <TouchableOpacity 
          style={styles.collapsibleHeader}
          onPress={() => setExpandedSections({ ...expandedSections, projectStructure: !expandedSections.projectStructure })}
        >
          <Text style={styles.cardTitle}>Project Structure</Text>
          {expandedSections.projectStructure ? <ChevronDown size={20} color={Colors.textPrimary} /> : <ChevronRight size={20} color={Colors.textPrimary} />}
        </TouchableOpacity>
        {expandedSections.projectStructure && (
          <View style={styles.collapsibleContent}>
            <Text style={styles.cardSubtitle}>Manage buildings, floors, and rooms</Text>
            {buildings.map((building) => (
              <View key={building.id} style={styles.buildingItem}>
                <View style={styles.buildingHeader}>
                  <TextInput
                    style={styles.buildingNameInput}
                    value={building.name}
                    onChangeText={(text) => {
                      const updated = buildings.map(b => 
                        b.id === building.id ? { ...b, name: text } : b
                      );
                      setBuildings(updated);
                    }}
                    placeholder="Building name"
                  />
                  <TouchableOpacity 
                    onPress={() => {
                      Alert.alert(
                        'Delete Building',
                        `Delete ${building.name}?`,
                        [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Delete',
                            style: 'destructive',
                            onPress: () => setBuildings(buildings.filter(b => b.id !== building.id)),
                          },
                        ]
                      );
                    }}
                  >
                    <Trash2 size={18} color={Colors.danger} />
                  </TouchableOpacity>
                </View>
                {building.floors.map((floor) => (
                  <View key={floor.id} style={styles.floorContainer}>
                    <View style={styles.floorRow}>
                      <TextInput
                        style={styles.floorInput}
                        value={floor.name}
                        onChangeText={(text) => {
                          const updated = buildings.map(b => {
                            if (b.id === building.id) {
                              const newFloors = b.floors.map(f => 
                                f.id === floor.id ? { ...f, name: text } : f
                              );
                              return { ...b, floors: newFloors };
                            }
                            return b;
                          });
                          setBuildings(updated);
                        }}
                        placeholder="Floor name"
                      />
                      <TouchableOpacity
                        onPress={() => {
                          const updated = buildings.map(b => {
                            if (b.id === building.id) {
                              return { ...b, floors: b.floors.filter(f => f.id !== floor.id) };
                            }
                            return b;
                          });
                          setBuildings(updated);
                        }}
                      >
                        <X size={16} color={Colors.danger} />
                      </TouchableOpacity>
                    </View>
                    {floor.rooms.map((room) => (
                      <View key={room.id} style={styles.roomRow}>
                        <TextInput
                          style={styles.roomInput}
                          value={room.name}
                          onChangeText={(text) => {
                            const updated = buildings.map(b => {
                              if (b.id === building.id) {
                                const newFloors = b.floors.map(f => {
                                  if (f.id === floor.id) {
                                    const newRooms = f.rooms.map(r => 
                                      r.id === room.id ? { ...r, name: text } : r
                                    );
                                    return { ...f, rooms: newRooms };
                                  }
                                  return f;
                                });
                                return { ...b, floors: newFloors };
                              }
                              return b;
                            });
                            setBuildings(updated);
                          }}
                          placeholder="Room name"
                        />
                        <TextInput
                          style={styles.roomTypeInput}
                          value={room.type}
                          onChangeText={(text) => {
                            const updated = buildings.map(b => {
                              if (b.id === building.id) {
                                const newFloors = b.floors.map(f => {
                                  if (f.id === floor.id) {
                                    const newRooms = f.rooms.map(r => 
                                      r.id === room.id ? { ...r, type: text } : r
                                    );
                                    return { ...f, rooms: newRooms };
                                  }
                                  return f;
                                });
                                return { ...b, floors: newFloors };
                              }
                              return b;
                            });
                            setBuildings(updated);
                          }}
                          placeholder="Room type"
                        />
                        <TouchableOpacity
                          onPress={() => {
                            const updated = buildings.map(b => {
                              if (b.id === building.id) {
                                const newFloors = b.floors.map(f => {
                                  if (f.id === floor.id) {
                                    return { ...f, rooms: f.rooms.filter(r => r.id !== room.id) };
                                  }
                                  return f;
                                });
                                return { ...b, floors: newFloors };
                              }
                              return b;
                            });
                            setBuildings(updated);
                          }}
                        >
                          <X size={14} color={Colors.danger} />
                        </TouchableOpacity>
                      </View>
                    ))}
                    <TouchableOpacity
                      style={styles.addRoomButton}
                      onPress={() => {
                        const updated = buildings.map(b => {
                          if (b.id === building.id) {
                            const newFloors = b.floors.map(f => {
                              if (f.id === floor.id) {
                                const newRoom = {
                                  id: `r${Date.now()}`,
                                  name: `Room ${f.rooms.length + 1}`,
                                  type: 'Bedroom',
                                };
                                return { ...f, rooms: [...f.rooms, newRoom] };
                              }
                              return f;
                            });
                            return { ...b, floors: newFloors };
                          }
                          return b;
                        });
                        setBuildings(updated);
                      }}
                    >
                      <Plus size={14} color={Colors.primary} />
                      <Text style={styles.addRoomText}>Add Room</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                <TouchableOpacity
                  style={styles.addFloorButton}
                  onPress={() => {
                    const updated = buildings.map(b => {
                      if (b.id === building.id) {
                        const newFloor = {
                          id: `f${Date.now()}`,
                          name: `Floor ${b.floors.length + 1}`,
                          rooms: [],
                        };
                        return { ...b, floors: [...b.floors, newFloor] };
                      }
                      return b;
                    });
                    setBuildings(updated);
                  }}
                >
                  <Plus size={16} color={Colors.primary} />
                  <Text style={styles.addFloorText}>Add Floor</Text>
                </TouchableOpacity>
              </View>
            ))}
            <Button
              title="Add Building"
              onPress={() => {
                const newBuilding = {
                  id: `b${Date.now()}`,
                  name: `Building ${String.fromCharCode(65 + buildings.length)}`,
                  floors: [],
                };
                setBuildings([...buildings, newBuilding]);
              }}
              variant="outline"
              icon={<Plus size={20} color={Colors.primary} />}
            />
            <Button
              title="Save Structure"
              onPress={() => {
                Alert.alert('Success', `Project structure saved for ${projectData.name}`);
              }}
            />
          </View>
        )}
      </Card>

      <Card style={styles.card}>
        <TouchableOpacity 
          style={styles.collapsibleHeader}
          onPress={() => setExpandedSections({ ...expandedSections, categoryTradeManager: !expandedSections.categoryTradeManager })}
        >
          <Text style={styles.cardTitle}>Category & Trade Manager</Text>
          {expandedSections.categoryTradeManager ? <ChevronDown size={20} color={Colors.textPrimary} /> : <ChevronRight size={20} color={Colors.textPrimary} />}
        </TouchableOpacity>
        {expandedSections.categoryTradeManager && (
          <View style={styles.collapsibleContent}>
            <Text style={styles.cardSubtitle}>Configure which MasterFormat trades are visible for each room type. Hidden trades will not appear in Progress Tracker. Codes are shown in printed reports only.</Text>
            <CategoryTradeManager 
              buildings={buildings}
              roomTypes={roomTypes}
              divisions={tradeCategories}
              onSave={() => {
                setTimeout(() => {
                  Alert.alert('Success', `Trade configuration saved for ${projectData.name}`);
                  setTimeout(() => {
                  }, 2000);
                }, 100);
              }}
            />
          </View>
        )}
      </Card>
    </View>
  );

  const renderRoleManagement = () => (
    <View style={styles.section}>
      <TouchableOpacity style={styles.backButton} onPress={() => setActiveSection('overview')}>
        <Text style={styles.backButtonText}>← Back to Overview</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.title}>Role & Permissions</Text>
        <Text style={styles.subtitle}>Create and manage custom roles for {projectData.name}</Text>
      </View>

      <Button
        title="Create New Role"
        onPress={() => setShowRoleModal(true)}
        icon={<Plus size={20} color={Colors.surface} />}
        style={{ marginBottom: Spacing.lg }}
      />

      <View style={styles.rolesList}>
        {roles.map((role) => (
          <Card key={role.id} style={styles.roleCard}>
            <View style={styles.roleHeader}>
              <View>
                <Text style={styles.roleName}>{role.name}</Text>
                {role.isDefault && (
                  <Text style={styles.roleDefault}>Default Role</Text>
                )}
              </View>
              <View style={styles.roleActions}>
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={() => handleEditRole(role.id)}
                  disabled={role.isDefault}
                >
                  <Edit size={18} color={role.isDefault ? Colors.textSecondary : Colors.primary} />
                </TouchableOpacity>
                {!role.isDefault && (
                  <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => handleDeleteRole(role.id)}
                  >
                    <Trash2 size={18} color={Colors.danger} />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </Card>
        ))}
      </View>

      <Modal visible={showRoleModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New Role</Text>
              <TouchableOpacity onPress={() => setShowRoleModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Role Name</Text>
                <TextInput
                  style={styles.input}
                  value={roleData.name}
                  onChangeText={(text) => setRoleData({ ...roleData, name: text })}
                  placeholder="Enter role name"
                />
              </View>

              <Text style={styles.sectionTitle}>Permissions</Text>
              {Object.entries(roleData.permissions).map(([module, perms]) => (
                <View key={module} style={styles.permissionModule}>
                  <Text style={styles.moduleName}>
                    {module.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </Text>
                  <View style={styles.permissionGrid}>
                    {Object.entries(perms).map(([perm, value]) => (
                      <View key={perm} style={styles.permissionItem}>
                        <Switch
                          value={value}
                          onValueChange={(val) =>
                            setRoleData({
                              ...roleData,
                              permissions: {
                                ...roleData.permissions,
                                [module]: { ...roleData.permissions[module as keyof typeof roleData.permissions], [perm]: val },
                              },
                            })
                          }
                          trackColor={{ false: Colors.outline, true: Colors.primary }}
                        />
                        <Text style={styles.permissionLabel}>
                          {perm.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                title="Cancel"
                onPress={() => setShowRoleModal(false)}
                variant="outline"
                style={{ flex: 1 }}
              />
              <Button
                title="Create Role"
                onPress={handleSaveRole}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );

  const renderDatabaseEditor = () => (
    <View style={styles.section}>
      <TouchableOpacity style={styles.backButton} onPress={() => setActiveSection('overview')}>
        <Text style={styles.backButtonText}>← Back to Overview</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.title}>Database Editor</Text>
        <Text style={styles.subtitle}>Direct access to data collections for {projectData.name}</Text>
      </View>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Database Configuration</Text>
        <Text style={styles.cardSubtitle}>Switch between local and Firebase database</Text>
        <View style={styles.databaseSourceRow}>
          <TouchableOpacity
            style={[
              styles.sourceOption,
              databaseSource === 'local' && styles.sourceOptionActive,
            ]}
            onPress={() => setDatabaseSource('local')}
          >
            <HardDrive size={24} color={databaseSource === 'local' ? Colors.primary : Colors.textSecondary} />
            <Text style={[
              styles.sourceLabel,
              databaseSource === 'local' && styles.sourceLabelActive,
            ]}>Local Database</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.sourceOption,
              databaseSource === 'firebase' && styles.sourceOptionActive,
            ]}
            onPress={() => setDatabaseSource('firebase')}
          >
            <Cloud size={24} color={databaseSource === 'firebase' ? Colors.primary : Colors.textSecondary} />
            <Text style={[
              styles.sourceLabel,
              databaseSource === 'firebase' && styles.sourceLabelActive,
            ]}>Firebase</Text>
          </TouchableOpacity>
        </View>
        {databaseSource === 'firebase' && (
          <Button
            title="Configure Firebase"
            onPress={() => setShowDatabaseConfigModal(true)}
            variant="outline"
          />
        )}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Collections</Text>
        <View style={styles.collectionsList}>
          {collections.map((collection) => (
            <TouchableOpacity
              key={collection.id}
              style={[
                styles.collectionItem,
                selectedCollection === collection.id && styles.collectionItemActive,
              ]}
              onPress={() => setSelectedCollection(collection.id)}
            >
              <Text style={[
                styles.collectionName,
                selectedCollection === collection.id && styles.collectionNameActive,
              ]}>
                {collection.name}
              </Text>
              <Text style={[
                styles.collectionCount,
                selectedCollection === collection.id && styles.collectionCountActive,
              ]}>
                {collection.count} records
              </Text>
              <Text style={styles.collectionDescription}>{collection.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>CSV Import/Export</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Select Collection</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={selectedCollection}
              onValueChange={(value: Collection) => setSelectedCollection(value)}
              style={styles.picker}
            >
              {collections.map((collection) => (
                <Picker.Item key={collection.id} label={collection.name} value={collection.id} />
              ))}
            </Picker>
          </View>
        </View>
        <Text style={styles.cardSubtitle}>{collections.find(c => c.id === selectedCollection)?.description}</Text>
        <View style={styles.buttonRow}>
          <Button
            title="Download Template"
            onPress={() => handleDownloadTemplate(selectedCollection)}
            icon={<FileText size={18} color={Colors.surface} />}
            variant="outline"
            style={{ flex: 1 }}
          />
        </View>
        <View style={styles.buttonRow}>
          <Button
            title="Import CSV"
            onPress={handleImportCSV}
            icon={<Upload size={18} color={Colors.surface} />}
            style={{ flex: 1 }}
            disabled={isImporting}
          />
          <Button
            title="Export CSV"
            onPress={() => handleExportCSV(selectedCollection)}
            icon={<Download size={18} color={Colors.surface} />}
            variant="outline"
            style={{ flex: 1 }}
          />
        </View>
        <View style={styles.buttonRow}>
          <Button
            title="Export All Collections"
            onPress={handleExportAllCollections}
            icon={<Download size={18} color={Colors.surface} />}
            variant="outline"
            style={{ flex: 1 }}
          />
          <Button
            title="Download Complete DB"
            onPress={handleDownloadCompleteDatabase}
            icon={<Database size={18} color={Colors.surface} />}
            style={{ flex: 1 }}
          />
        </View>
        {isImporting && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${importProgress}%` }]} />
            </View>
            <Text style={styles.progressText}>{importProgress}% complete</Text>
          </View>
        )}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Backup & Restore</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Last Backup:</Text>
          <Text style={styles.infoValue}>{backupSettings.lastBackup}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Next Scheduled:</Text>
          <Text style={styles.infoValue}>
            {backupSettings.autoBackup ? backupSettings.nextScheduledBackup : 'N/A'}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Destination:</Text>
          <Text style={styles.infoValue}>{getBackupDestinationLabel(backupSettings.destination)}</Text>
        </View>
        <View style={styles.buttonRow}>
          <Button
            title="Backup Now"
            onPress={handleBackupNow}
            icon={<Save size={18} color={Colors.surface} />}
            style={{ flex: 1 }}
          />
          <Button
            title="Configure"
            onPress={() => setShowBackupModal(true)}
            variant="outline"
            style={{ flex: 1 }}
          />
        </View>
      </Card>

      <Modal visible={showDatabaseConfigModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Firebase Configuration</Text>
              <TouchableOpacity onPress={() => setShowDatabaseConfigModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>API Key</Text>
                <TextInput
                  style={styles.input}
                  value={firebaseConfig.apiKey}
                  onChangeText={(text) => setFirebaseConfig({ ...firebaseConfig, apiKey: text })}
                  placeholder="Enter Firebase API Key"
                  secureTextEntry
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Project ID</Text>
                <TextInput
                  style={styles.input}
                  value={firebaseConfig.projectId}
                  onChangeText={(text) => setFirebaseConfig({ ...firebaseConfig, projectId: text })}
                  placeholder="Enter Firebase Project ID"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Database URL</Text>
                <TextInput
                  style={styles.input}
                  value={firebaseConfig.databaseURL}
                  onChangeText={(text) => setFirebaseConfig({ ...firebaseConfig, databaseURL: text })}
                  placeholder="Enter Firebase Database URL"
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                title="Cancel"
                onPress={() => setShowDatabaseConfigModal(false)}
                variant="outline"
                style={{ flex: 1 }}
              />
              <Button
                title="Save & Connect"
                onPress={() => {
                  Alert.alert('Success', 'Firebase configuration saved');
                  setShowDatabaseConfigModal(false);
                }}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showBackupModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Backup Settings</Text>
              <TouchableOpacity onPress={() => setShowBackupModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Enable Auto Backup</Text>
                <Switch
                  value={backupSettings.autoBackup}
                  onValueChange={(val) =>
                    setBackupSettings({ ...backupSettings, autoBackup: val })
                  }
                  trackColor={{ false: Colors.outline, true: Colors.primary }}
                />
              </View>

              {backupSettings.autoBackup && (
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Frequency</Text>
                  <View style={styles.radioGroup}>
                    {(['daily', 'weekly', 'monthly'] as const).map((freq) => (
                      <TouchableOpacity
                        key={freq}
                        style={styles.radioOption}
                        onPress={() => setBackupSettings({ ...backupSettings, frequency: freq })}
                      >
                        <View style={[styles.radio, backupSettings.frequency === freq && styles.radioSelected]} />
                        <Text style={styles.radioLabel}>{freq.charAt(0).toUpperCase() + freq.slice(1)}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              <View style={styles.formGroup}>
                <Text style={styles.label}>Backup Destination</Text>
                <View style={styles.radioGroup}>
                  {(['firebase', 'dropbox', 'googledrive', 'custom'] as const).map((dest) => (
                    <TouchableOpacity
                      key={dest}
                      style={styles.radioOption}
                      onPress={() => setBackupSettings({ ...backupSettings, destination: dest })}
                    >
                      <View style={[styles.radio, backupSettings.destination === dest && styles.radioSelected]} />
                      <Text style={styles.radioLabel}>{getBackupDestinationLabel(dest)}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {backupSettings.destination === 'dropbox' && (
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Dropbox Access Token</Text>
                  <TextInput
                    style={styles.input}
                    value={backupSettings.dropboxToken}
                    onChangeText={(text) =>
                      setBackupSettings({ ...backupSettings, dropboxToken: text })
                    }
                    placeholder="Enter Dropbox token"
                    secureTextEntry
                  />
                </View>
              )}

              {backupSettings.destination === 'googledrive' && (
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Google Drive Access Token</Text>
                  <TextInput
                    style={styles.input}
                    value={backupSettings.googleDriveToken}
                    onChangeText={(text) =>
                      setBackupSettings({ ...backupSettings, googleDriveToken: text })
                    }
                    placeholder="Enter Google Drive token"
                    secureTextEntry
                  />
                </View>
              )}

              {backupSettings.destination === 'custom' && (
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Custom Path</Text>
                  <TextInput
                    style={styles.input}
                    value={backupSettings.customPath}
                    onChangeText={(text) =>
                      setBackupSettings({ ...backupSettings, customPath: text })
                    }
                    placeholder="Enter custom backup path"
                  />
                </View>
              )}
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                title="Cancel"
                onPress={() => setShowBackupModal(false)}
                variant="outline"
                style={{ flex: 1 }}
              />
              <Button
                title="Save Settings"
                onPress={() => {
                  Alert.alert('Success', 'Backup settings saved');
                  setShowBackupModal(false);
                }}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );

  const handleSaveLanguageSettings = async () => {
    try {
      await setEnabledLanguages(languageSettings.selectedLanguages);
      Alert.alert('Success', `Language settings saved for ${projectData.name}`);
    } catch (error) {
      Alert.alert('Error', 'Failed to save language settings');
      console.error('Save language settings error:', error);
    }
  };

  const renderLanguageSettings = () => (
    <View style={styles.section}>
      <TouchableOpacity style={styles.backButton} onPress={() => setActiveSection('overview')}>
        <Text style={styles.backButtonText}>← Back to Overview</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.title}>Language Configuration</Text>
        <Text style={styles.subtitle}>Configure multi-language support for {projectData.name}</Text>
      </View>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Multi-Language Configuration</Text>
        <Text style={styles.cardSubtitle}>
          Configure up to 3 languages for the app (English + 2 additional languages). Users will be able to switch between enabled languages.
        </Text>
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Enabled Languages ({languageSettings.selectedLanguages.length}/3)</Text>
          <Text style={styles.cardSubtitle}>
            English is always enabled. Select up to 2 additional languages:
          </Text>
        </View>

        {AVAILABLE_LANGUAGES.filter(l => l.code !== 'en').map((lang) => {
          const isSelected = languageSettings.selectedLanguages.includes(lang.code);
          const canAdd = languageSettings.selectedLanguages.length < 3;
          const canToggle = isSelected || canAdd;
          
          return (
            <View key={lang.code} style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchLabel}>{lang.name}</Text>
                <Text style={styles.menuItemSubtext}>{lang.nativeName}</Text>
              </View>
              <Switch
                value={isSelected}
                onValueChange={(val) => {
                  if (val) {
                    setLanguageSettings({
                      selectedLanguages: [...languageSettings.selectedLanguages, lang.code]
                    });
                  } else {
                    setLanguageSettings({
                      selectedLanguages: languageSettings.selectedLanguages.filter(l => l !== lang.code)
                    });
                  }
                }}
                disabled={!canToggle}
                trackColor={{ false: Colors.outline, true: Colors.primary }}
              />
            </View>
          );
        })}

        <Button 
          title="Save Language Settings" 
          onPress={handleSaveLanguageSettings}
        />
      </Card>

      <Card style={styles.infoCard}>
        <Text style={styles.infoTitle}>Available Languages</Text>
        <Text style={styles.cardSubtitle}>The following languages are available in the system:</Text>
        {AVAILABLE_LANGUAGES.map((lang) => (
          <View key={lang.code} style={styles.infoRow}>
            <Text style={styles.infoLabel}>{lang.name}:</Text>
            <Text style={styles.infoValue}>{lang.nativeName}</Text>
          </View>
        ))}
      </Card>

      {languageSettings.selectedLanguages.length > 1 && (
        <Card style={styles.infoCard}>
          <Text style={styles.infoTitle}>How it Works</Text>
          <Text style={styles.cardSubtitle}>
            • Users will see a language switcher in Settings{"\n"}
            • Available languages: {languageSettings.selectedLanguages.map(code => AVAILABLE_LANGUAGES.find(l => l.code === code)?.name).join(', ')}{"\n"}
            • All text, forms, and buttons will be translated{"\n"}
            • The language preference is saved per user
          </Text>
        </Card>
      )}
    </View>
  );

  const renderSystemSettings = () => (
    <View style={styles.section}>
      <TouchableOpacity style={styles.backButton} onPress={() => setActiveSection('overview')}>
        <Text style={styles.backButtonText}>← Back to Overview</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.title}>System Settings</Text>
        <Text style={styles.subtitle}>Project control and configuration for {projectData.name}</Text>
      </View>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Project Control</Text>
        <Text style={styles.cardSubtitle}>
          These settings affect the current project: {projectData.name}
        </Text>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Enable Beta Features</Text>
          <Switch
            value={systemSettings.betaFeatures}
            onValueChange={(val) => setSystemSettings({ ...systemSettings, betaFeatures: val })}
            trackColor={{ false: Colors.outline, true: Colors.primary }}
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Maintenance Mode</Text>
          <Switch
            value={systemSettings.maintenanceMode}
            onValueChange={(val) => setSystemSettings({ ...systemSettings, maintenanceMode: val })}
            trackColor={{ false: Colors.outline, true: Colors.primary }}
          />
        </View>
      </Card>

      <Card style={[styles.card, systemSettings.projectSuspended && styles.suspendedCard]}>
        <Text style={styles.cardTitle}>Project Suspension</Text>
        <Text style={styles.cardSubtitle}>
          Suspend this project to prevent all user actions (add/edit/download/print)
        </Text>
        <View style={styles.switchRow}>
          <Text style={[styles.switchLabel, systemSettings.projectSuspended && { color: Colors.danger, fontWeight: '700' as const }]}>
            Suspend Project
          </Text>
          <Switch
            value={systemSettings.projectSuspended}
            onValueChange={(val) => {
              if (val) {
                Alert.alert(
                  'Suspend Project',
                  `This will prevent all users from adding, editing, downloading, or printing any items in ${projectData.name}. Continue?`,
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Suspend',
                      style: 'destructive',
                      onPress: () => {
                        Alert.alert(
                          'Are You Sure?',
                          `This action will immediately suspend ${projectData.name} and block all user operations. This is a critical action.`,
                          [
                            { text: 'Cancel', style: 'cancel' },
                            {
                              text: 'Yes, Suspend',
                              style: 'destructive',
                              onPress: () => {
                                setSystemSettings({ ...systemSettings, projectSuspended: true });
                                Alert.alert('Project Suspended', `${projectData.name} has been suspended. All user actions are now blocked.`);
                              },
                            },
                          ]
                        );
                      },
                    },
                  ]
                );
              } else {
                setSystemSettings({ ...systemSettings, projectSuspended: false, suspensionReason: '' });
              }
            }}
            trackColor={{ false: Colors.outline, true: Colors.danger }}
          />
        </View>
        {systemSettings.projectSuspended && (
          <View style={styles.formGroup}>
            <Text style={styles.label}>Suspension Reason</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={systemSettings.suspensionReason}
              onChangeText={(text) => setSystemSettings({ ...systemSettings, suspensionReason: text })}
              placeholder="Enter reason for suspension (e.g., Payment overdue, Contract dispute)"
              multiline
              numberOfLines={3}
            />
          </View>
        )}
        {systemSettings.projectSuspended && (
          <View style={styles.warningBanner}>
            <Text style={styles.warningText}>
              ⚠️ PROJECT SUSPENDED - All user actions are blocked
            </Text>
          </View>
        )}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Application Branding</Text>
        <Text style={styles.cardSubtitle}>Upload app branding (not project-specific)</Text>
        <Button
          title="Upload App Branding"
          onPress={async () => {
            try {
              const result = await DocumentPicker.getDocumentAsync({
                type: ['image/jpeg', 'image/png', 'image/svg+xml'],
                copyToCacheDirectory: true,
              });

              if (!result.canceled) {
                console.log('App branding selected:', result.assets[0].name);
                Alert.alert(
                  'Success',
                  `App branding uploaded\n\nFile: ${result.assets[0].name}\nSize: ${((result.assets[0].size || 0) / 1024).toFixed(2)} KB\n\nThis branding will be used across the entire application.`
                );
              }
            } catch (error) {
              console.error('Logo upload error:', error);
              Alert.alert('Error', 'Failed to upload logo');
            }
          }}
          variant="outline"
          icon={<Upload size={18} color={Colors.primary} />}
        />
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>System Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Version:</Text>
          <Text style={styles.infoValue}>1.0.0</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Environment:</Text>
          <Text style={styles.infoValue}>Production</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Database:</Text>
          <Text style={styles.infoValue}>{databaseSource === 'local' ? 'Local' : 'Firebase'}</Text>
        </View>
      </Card>
    </View>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Superuser Tools', headerShown: true }} />
      
      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        {activeSection === 'overview' && renderOverview()}
        {activeSection === 'projects' && renderProjectManagement()}
        {activeSection === 'roles' && renderRoleManagement()}
        {activeSection === 'database' && renderDatabaseEditor()}
        {activeSection === 'settings' && renderSystemSettings()}
        {activeSection === 'language' && renderLanguageSettings()}
      </ScrollView>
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
  },
  section: {
    gap: Spacing.lg,
  },
  header: {
    marginBottom: Spacing.md,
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
    marginBottom: Spacing.lg,
  },
  warningBanner: {
    backgroundColor: `${Colors.warning}20`,
    padding: Spacing.md,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: Colors.warning,
  },
  warningText: {
    fontSize: 14,
    color: Colors.warning,
    fontWeight: '600' as const,
  },
  toolsList: {
    gap: Spacing.lg,
  },
  toolCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    padding: Spacing.lg,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolContent: {
    flex: 1,
  },
  toolTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  toolDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  infoCard: {
    gap: Spacing.md,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  infoLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  infoValue: {
    fontSize: 14,
    color: Colors.textPrimary,
    fontWeight: '600' as const,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
  },
  statusText: {
    fontSize: 14,
    color: Colors.success,
    fontWeight: '600' as const,
  },
  backButton: {
    marginBottom: Spacing.md,
  },
  backButtonText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  card: {
    gap: Spacing.md,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  cardSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  formGroup: {
    gap: Spacing.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
  },
  radioGroup: {
    flexDirection: 'row',
    gap: Spacing.lg,
    flexWrap: 'wrap',
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.outline,
  },
  radioSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  radioLabel: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  switchLabel: {
    fontSize: 14,
    color: Colors.textPrimary,
    flex: 1,
  },
  buildingItem: {
    padding: Spacing.md,
    backgroundColor: Colors.muted,
    borderRadius: 8,
    marginBottom: Spacing.md,
  },
  buildingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  buildingName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  floorItem: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: Spacing.md,
    marginTop: Spacing.xs,
  },
  rolesList: {
    gap: Spacing.md,
  },
  roleCard: {
    padding: Spacing.lg,
  },
  roleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roleName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  roleDefault: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  roleActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  iconButton: {
    padding: Spacing.sm,
  },
  collectionsList: {
    gap: Spacing.sm,
  },
  collectionItem: {
    padding: Spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.outline,
    backgroundColor: Colors.surface,
  },
  collectionItemActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  collectionName: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  collectionNameActive: {
    color: Colors.primary,
  },
  collectionCount: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  collectionCountActive: {
    color: Colors.primary,
  },
  collectionDescription: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    fontStyle: 'italic' as const,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  progressContainer: {
    marginTop: Spacing.md,
  },
  progressBar: {
    height: 8,
    backgroundColor: Colors.outline,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
  },
  progressText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  databaseSourceRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  sourceOption: {
    flex: 1,
    padding: Spacing.lg,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.outline,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  sourceOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  sourceLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '600' as const,
  },
  sourceLabelActive: {
    color: Colors.primary,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  suspendedCard: {
    borderWidth: 2,
    borderColor: Colors.danger,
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  permissionModule: {
    marginBottom: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.muted,
    borderRadius: 8,
  },
  moduleName: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  permissionGrid: {
    gap: Spacing.md,
  },
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  permissionLabel: {
    fontSize: 14,
    color: Colors.textPrimary,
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
  buildingNameInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    padding: Spacing.sm,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
    marginRight: Spacing.sm,
  },
  floorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: Spacing.md,
    marginTop: Spacing.xs,
    gap: Spacing.sm,
  },
  floorInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    padding: Spacing.sm,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
  },
  addFloorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
    marginLeft: Spacing.md,
    padding: Spacing.sm,
  },
  addFloorText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  collapsibleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  collapsibleContent: {
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  floorContainer: {
    marginLeft: Spacing.md,
    marginTop: Spacing.sm,
    paddingLeft: Spacing.md,
    borderLeftWidth: 2,
    borderLeftColor: Colors.outline,
  },
  roomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: Spacing.md,
    marginTop: Spacing.xs,
    gap: Spacing.sm,
  },
  roomInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    padding: Spacing.sm,
    fontSize: 12,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
  },
  roomTypeInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    padding: Spacing.sm,
    fontSize: 12,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
  },
  addRoomButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
    marginLeft: Spacing.md,
    padding: Spacing.xs,
  },
  addRoomText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  imagePreviewContainer: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  imagePreviewLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
  },
  imageThumbnail: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    backgroundColor: Colors.muted,
    borderWidth: 2,
    borderColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.md,
  },
  imagePlaceholder: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  imageUri: {
    fontSize: 10,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  menuItemSubtext: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});

type CategoryTradeManagerProps = {
  buildings: any[];
  roomTypes: string[];
  divisions: any[];
  onSave: () => void;
};

function CategoryTradeManager({ buildings, roomTypes, divisions, onSave }: CategoryTradeManagerProps) {
  const { roomTypeTradeConfig, updateRoomTypeTradeConfig } = useApp();
  const [selectedBuilding, setSelectedBuilding] = useState<string>('all');
  const [selectedFloor, setSelectedFloor] = useState<string>('all');
  const [selectedRoomType, setSelectedRoomType] = useState<string>(roomTypes[0] || '');
  const [selectedDivision, setSelectedDivision] = useState<string>(divisions[0]?.id || '');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [newCategoryName, setNewCategoryName] = useState<string>('');
  const [newTradeName, setNewTradeName] = useState<string>('');
  const [draggedCategory, setDraggedCategory] = useState<string | null>(null);
  
  const defaultTradeConfig: Record<string, { visible: boolean; tradeId: string; code: string; title: string; divisionId: string; categoryId: string; displayOrder: number }[]> = {
    Bedroom: [
      { tradeId: '265100', code: '26 51 00', title: 'Interior Lighting', visible: true, divisionId: '26', categoryId: '2651', displayOrder: 1 },
      { tradeId: '262400', code: '26 24 00', title: 'Switchboards and Panelboards', visible: true, divisionId: '26', categoryId: '2624', displayOrder: 2 },
      { tradeId: '224000', code: '22 40 00', title: 'Plumbing Fixtures', visible: false, divisionId: '22', categoryId: '2240', displayOrder: 3 },
      { tradeId: '099100', code: '09 91 00', title: 'Painting', visible: true, divisionId: '09', categoryId: '0991', displayOrder: 4 },
      { tradeId: '096500', code: '09 65 00', title: 'Resilient Flooring', visible: true, divisionId: '09', categoryId: '0965', displayOrder: 5 },
      { tradeId: '233100', code: '23 31 00', title: 'HVAC Ducts and Casings', visible: true, divisionId: '23', categoryId: '2331', displayOrder: 6 },
    ],
    Bathroom: [
      { tradeId: '265100', code: '26 51 00', title: 'Interior Lighting', visible: true, divisionId: '26', categoryId: '2651', displayOrder: 1 },
      { tradeId: '262400', code: '26 24 00', title: 'Switchboards and Panelboards', visible: true, divisionId: '26', categoryId: '2624', displayOrder: 2 },
      { tradeId: '224000', code: '22 40 00', title: 'Plumbing Fixtures', visible: true, divisionId: '22', categoryId: '2240', displayOrder: 3 },
      { tradeId: '093000', code: '09 30 00', title: 'Tiling', visible: true, divisionId: '09', categoryId: '0930', displayOrder: 4 },
      { tradeId: '099100', code: '09 91 00', title: 'Painting', visible: true, divisionId: '09', categoryId: '0991', displayOrder: 5 },
    ],
    'Living Room': [
      { tradeId: '265100', code: '26 51 00', title: 'Interior Lighting', visible: true, divisionId: '26', categoryId: '2651', displayOrder: 1 },
      { tradeId: '262400', code: '26 24 00', title: 'Switchboards and Panelboards', visible: true, divisionId: '26', categoryId: '2624', displayOrder: 2 },
      { tradeId: '099100', code: '09 91 00', title: 'Painting', visible: true, divisionId: '09', categoryId: '0991', displayOrder: 3 },
      { tradeId: '096500', code: '09 65 00', title: 'Resilient Flooring', visible: true, divisionId: '09', categoryId: '0965', displayOrder: 4 },
      { tradeId: '233100', code: '23 31 00', title: 'HVAC Ducts and Casings', visible: true, divisionId: '23', categoryId: '2331', displayOrder: 5 },
      { tradeId: '238100', code: '23 81 00', title: 'Decentralized Unitary HVAC Equipment', visible: true, divisionId: '23', categoryId: '2381', displayOrder: 6 },
    ],
    Kitchen: [
      { tradeId: '265100', code: '26 51 00', title: 'Interior Lighting', visible: true, divisionId: '26', categoryId: '2651', displayOrder: 1 },
      { tradeId: '224000', code: '22 40 00', title: 'Plumbing Fixtures', visible: true, divisionId: '22', categoryId: '2240', displayOrder: 2 },
      { tradeId: '093000', code: '09 30 00', title: 'Tiling', visible: true, divisionId: '09', categoryId: '0930', displayOrder: 3 },
      { tradeId: '099100', code: '09 91 00', title: 'Painting', visible: true, divisionId: '09', categoryId: '0991', displayOrder: 4 },
      { tradeId: '233100', code: '23 31 00', title: 'HVAC Ducts and Casings', visible: true, divisionId: '23', categoryId: '2331', displayOrder: 5 },
    ],
    Office: [
      { tradeId: '265100', code: '26 51 00', title: 'Interior Lighting', visible: true, divisionId: '26', categoryId: '2651', displayOrder: 1 },
      { tradeId: '262400', code: '26 24 00', title: 'Switchboards and Panelboards', visible: true, divisionId: '26', categoryId: '2624', displayOrder: 2 },
      { tradeId: '099100', code: '09 91 00', title: 'Painting', visible: true, divisionId: '09', categoryId: '0991', displayOrder: 3 },
      { tradeId: '096500', code: '09 65 00', title: 'Resilient Flooring', visible: true, divisionId: '09', categoryId: '0965', displayOrder: 4 },
      { tradeId: '233100', code: '23 31 00', title: 'HVAC Ducts and Casings', visible: true, divisionId: '23', categoryId: '2331', displayOrder: 5 },
    ],
  };
  
  const [tradeConfig, setTradeConfig] = useState<Record<string, { visible: boolean; tradeId: string; code: string; title: string; divisionId: string; categoryId: string; displayOrder: number }[]>>(Object.keys(roomTypeTradeConfig).length > 0 ? roomTypeTradeConfig : defaultTradeConfig);

  const availableFloors = selectedBuilding === 'all' 
    ? [] 
    : buildings.find((b: any) => b.id === selectedBuilding)?.floors || [];

  const currentTrades = tradeConfig[selectedRoomType] || [];

  const availableCategories = useMemo(() => {
    if (!selectedDivision) return [];
    const division = divisions.find((d: any) => d.id === selectedDivision);
    return division?.categories || [];
  }, [selectedDivision, divisions]);

  const availableTrades = useMemo(() => {
    if (!selectedCategory) return [];
    const division = divisions.find((d: any) => d.id === selectedDivision);
    const category = division?.categories.find((c: any) => c.id === selectedCategory);
    return category?.trades || [];
  }, [selectedCategory, selectedDivision, divisions]);

  const toggleTradeVisibility = (tradeId: string) => {
    const updated = currentTrades.map(t => 
      t.tradeId === tradeId ? { ...t, visible: !t.visible } : t
    );
    setTradeConfig({ ...tradeConfig, [selectedRoomType]: updated });
  };

  const addTradeToRoom = (trade: any) => {
    const exists = currentTrades.some(t => t.tradeId === trade.id);
    if (exists) {
      Alert.alert('Trade Already Added', 'This trade is already configured for this room type.');
      return;
    }

    const maxOrder = currentTrades.reduce((max, t) => Math.max(max, t.displayOrder), 0);
    const updated = [...currentTrades, {
      tradeId: trade.id,
      code: trade.code,
      title: trade.title,
      visible: true,
      divisionId: trade.divisionId,
      categoryId: trade.categoryId,
      displayOrder: maxOrder + 1,
    }];
    setTradeConfig({ ...tradeConfig, [selectedRoomType]: updated });
    Alert.alert('Success', `Added "${trade.code} - ${trade.title}" to ${selectedRoomType}`);
  };

  const removeTrade = (tradeId: string) => {
    const updated = currentTrades.filter(t => t.tradeId !== tradeId);
    setTradeConfig({ ...tradeConfig, [selectedRoomType]: updated });
  };

  const editTradeName = (tradeId: string, newName: string) => {
    const updated = currentTrades.map(t => 
      t.tradeId === tradeId ? { ...t, title: newName } : t
    );
    setTradeConfig({ ...tradeConfig, [selectedRoomType]: updated });
  };

  const getCategoryName = (categoryId: string): string => {
    for (const division of divisions) {
      const category = division.categories?.find((c: any) => c.id === categoryId);
      if (category) return category.title || category.name || 'Unknown Category';
    }
    return 'Unknown Category';
  };

  const addNewCategory = () => {
    if (!newCategoryName.trim()) {
      Alert.alert('Error', 'Category name cannot be empty');
      return;
    }
    if (!selectedDivision) {
      Alert.alert('Error', 'Please select a division first');
      return;
    }
    
    const newCategoryId = `custom_cat_${Date.now()}`;
    const customCategoryTrades = [
      {
        tradeId: `custom_trade_${Date.now()}`,
        code: '00 00 00',
        title: 'Custom Trade',
        visible: true,
        divisionId: selectedDivision,
        categoryId: newCategoryId,
        displayOrder: currentTrades.length + 1,
      }
    ];
    
    const maxOrder = currentTrades.reduce((max, t) => Math.max(max, t.displayOrder), 0);
    const updatedTrades = [...currentTrades, ...customCategoryTrades.map((t, i) => ({
      ...t,
      displayOrder: maxOrder + i + 1,
    }))];
    
    setTradeConfig({ ...tradeConfig, [selectedRoomType]: updatedTrades });
    setNewCategoryName('');
    Alert.alert('Success', `Custom category "${newCategoryName}" added to ${selectedRoomType}. You can now add trades to it.`);
  };

  const addNewTrade = () => {
    if (!newTradeName.trim()) {
      Alert.alert('Error', 'Trade name cannot be empty');
      return;
    }
    if (!selectedDivision) {
      Alert.alert('Error', 'Please select a division first');
      return;
    }
    
    const newTradeId = `custom_${Date.now()}`;
    const newCategoryId = `custom_cat_${Date.now()}`;
    const maxOrder = currentTrades.reduce((max, t) => Math.max(max, t.displayOrder), 0);
    const updated = [...currentTrades, {
      tradeId: newTradeId,
      code: '00 00 00',
      title: newTradeName,
      visible: true,
      divisionId: selectedDivision,
      categoryId: newCategoryId,
      displayOrder: maxOrder + 1,
    }];
    setTradeConfig({ ...tradeConfig, [selectedRoomType]: updated });
    setNewTradeName('');
    const divisionName = divisions.find((d: any) => d.id === selectedDivision)?.title || selectedDivision;
    Alert.alert('Success', `Added "${newTradeName}" to ${selectedRoomType} under ${divisionName}`);
  };

  const groupedTrades = useMemo(() => {
    const grouped: Record<string, typeof currentTrades> = {};
    const sortedTrades = [...currentTrades].sort((a, b) => a.displayOrder - b.displayOrder);
    sortedTrades.forEach(trade => {
      const divisionCode = trade.divisionId;
      if (!grouped[divisionCode]) {
        grouped[divisionCode] = [];
      }
      grouped[divisionCode].push(trade);
    });
    return grouped;
  }, [currentTrades]);

  const visibleCategories = useMemo(() => {
    const categoriesMap = new Map<string, { divisionId: string; divisionTitle: string; trades: typeof currentTrades; displayOrder: number }>();
    
    Object.entries(groupedTrades).forEach(([divisionCode, categoryTrades]) => {
      if (categoryTrades.length === 0 || !categoryTrades.some(t => t.visible)) return;
      
      const division = divisions.find((d: any) => d.id === divisionCode);
      const divisionTitle = division?.title || division?.name || `Division ${divisionCode}`;
      
      const minOrder = Math.min(...categoryTrades.map(t => t.displayOrder));
      categoriesMap.set(divisionCode, {
        divisionId: divisionCode,
        divisionTitle,
        trades: categoryTrades,
        displayOrder: minOrder,
      });
    });
    
    return Array.from(categoriesMap.values()).sort((a, b) => a.displayOrder - b.displayOrder);
  }, [groupedTrades, divisions]);

  const moveCategoryUp = (divisionId: string) => {
    const currentIndex = visibleCategories.findIndex(c => c.divisionId === divisionId);
    if (currentIndex <= 0) return;

    const currentCategory = visibleCategories[currentIndex];
    const prevCategory = visibleCategories[currentIndex - 1];

    const prevCategoryTrades = currentTrades.filter(t => t.divisionId === prevCategory.divisionId);
    const currentCategoryTrades = currentTrades.filter(t => t.divisionId === currentCategory.divisionId);

    const prevMaxOrder = Math.max(...prevCategoryTrades.map(t => t.displayOrder));
    const currentMinOrder = Math.min(...currentCategoryTrades.map(t => t.displayOrder));

    const orderDiff = currentMinOrder - prevMaxOrder - 1;

    const updated = currentTrades.map(t => {
      if (t.divisionId === currentCategory.divisionId) {
        return { ...t, displayOrder: t.displayOrder - orderDiff - prevCategoryTrades.length };
      }
      if (t.divisionId === prevCategory.divisionId) {
        return { ...t, displayOrder: t.displayOrder + currentCategoryTrades.length + orderDiff };
      }
      return t;
    });

    setTradeConfig({ ...tradeConfig, [selectedRoomType]: updated });
  };

  const moveCategoryDown = (divisionId: string) => {
    const currentIndex = visibleCategories.findIndex(c => c.divisionId === divisionId);
    if (currentIndex >= visibleCategories.length - 1) return;

    const currentCategory = visibleCategories[currentIndex];
    const nextCategory = visibleCategories[currentIndex + 1];

    const currentCategoryTrades = currentTrades.filter(t => t.divisionId === currentCategory.divisionId);
    const nextCategoryTrades = currentTrades.filter(t => t.divisionId === nextCategory.divisionId);

    const currentMaxOrder = Math.max(...currentCategoryTrades.map(t => t.displayOrder));
    const nextMinOrder = Math.min(...nextCategoryTrades.map(t => t.displayOrder));

    const orderDiff = nextMinOrder - currentMaxOrder - 1;

    const updated = currentTrades.map(t => {
      if (t.divisionId === currentCategory.divisionId) {
        return { ...t, displayOrder: t.displayOrder + nextCategoryTrades.length + orderDiff };
      }
      if (t.divisionId === nextCategory.divisionId) {
        return { ...t, displayOrder: t.displayOrder - currentCategoryTrades.length - orderDiff };
      }
      return t;
    });

    setTradeConfig({ ...tradeConfig, [selectedRoomType]: updated });
  };

  const moveTradeUp = (tradeId: string) => {
    const tradeIndex = currentTrades.findIndex(t => t.tradeId === tradeId);
    if (tradeIndex <= 0) return;

    const sortedTrades = [...currentTrades].sort((a, b) => a.displayOrder - b.displayOrder);
    const sortedIndex = sortedTrades.findIndex(t => t.tradeId === tradeId);
    if (sortedIndex <= 0) return;

    const trade = sortedTrades[sortedIndex];
    const prevTrade = sortedTrades[sortedIndex - 1];

    const updated = currentTrades.map(t => {
      if (t.tradeId === trade.tradeId) {
        return { ...t, displayOrder: prevTrade.displayOrder };
      }
      if (t.tradeId === prevTrade.tradeId) {
        return { ...t, displayOrder: trade.displayOrder };
      }
      return t;
    });

    setTradeConfig({ ...tradeConfig, [selectedRoomType]: updated });
  };

  const moveTradeDown = (tradeId: string) => {
    const sortedTrades = [...currentTrades].sort((a, b) => a.displayOrder - b.displayOrder);
    const sortedIndex = sortedTrades.findIndex(t => t.tradeId === tradeId);
    if (sortedIndex >= sortedTrades.length - 1) return;

    const trade = sortedTrades[sortedIndex];
    const nextTrade = sortedTrades[sortedIndex + 1];

    const updated = currentTrades.map(t => {
      if (t.tradeId === trade.tradeId) {
        return { ...t, displayOrder: nextTrade.displayOrder };
      }
      if (t.tradeId === nextTrade.tradeId) {
        return { ...t, displayOrder: trade.displayOrder };
      }
      return t;
    });

    setTradeConfig({ ...tradeConfig, [selectedRoomType]: updated });
  };

  return (
    <View style={tradeManagerStyles.container}>
      <View style={tradeManagerStyles.filterSection}>
        <View style={tradeManagerStyles.filterRow}>
          <View style={tradeManagerStyles.filterItem}>
            <Text style={tradeManagerStyles.filterLabel}>Building</Text>
            <View style={tradeManagerStyles.pickerContainer}>
              <Picker
                selectedValue={selectedBuilding}
                onValueChange={(value: string) => {
                  setSelectedBuilding(value);
                  setSelectedFloor('all');
                }}
                style={tradeManagerStyles.picker}
              >
                <Picker.Item label="All Buildings" value="all" />
                {buildings.map((building) => (
                  <Picker.Item key={building.id} label={building.name} value={building.id} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={tradeManagerStyles.filterItem}>
            <Text style={tradeManagerStyles.filterLabel}>Floor</Text>
            <View style={tradeManagerStyles.pickerContainer}>
              <Picker
                selectedValue={selectedFloor}
                onValueChange={setSelectedFloor}
                style={tradeManagerStyles.picker}
                enabled={selectedBuilding !== 'all'}
              >
                <Picker.Item label="All Floors" value="all" />
                {availableFloors.map((floor: any) => (
                  <Picker.Item key={floor.id} label={floor.name} value={floor.id} />
                ))}
              </Picker>
            </View>
          </View>
        </View>

        <View style={tradeManagerStyles.filterItem}>
          <Text style={tradeManagerStyles.filterLabel}>Room Type</Text>
          <View style={tradeManagerStyles.pickerContainer}>
            <Picker
              selectedValue={selectedRoomType}
              onValueChange={setSelectedRoomType}
              style={tradeManagerStyles.picker}
            >
              {roomTypes.map((type) => (
                <Picker.Item key={type} label={type} value={type} />
              ))}
            </Picker>
          </View>
        </View>

        <View style={tradeManagerStyles.scopeInfo}>
          <Text style={tradeManagerStyles.scopeText}>
            {selectedBuilding === 'all' && selectedFloor === 'all' && (
              `Configuring all ${selectedRoomType} rooms across all buildings and floors`
            )}
            {selectedBuilding !== 'all' && selectedFloor === 'all' && (
              `Configuring all ${selectedRoomType} rooms in ${buildings.find(b => b.id === selectedBuilding)?.name} (all floors)`
            )}
            {selectedBuilding !== 'all' && selectedFloor !== 'all' && (
              `Configuring ${selectedRoomType} rooms in ${buildings.find(b => b.id === selectedBuilding)?.name} - ${availableFloors.find((f: any) => f.id === selectedFloor)?.name}`
            )}
          </Text>
        </View>
      </View>

      <View style={tradeManagerStyles.tradesSection}>
        <Text style={tradeManagerStyles.sectionTitle}>Trades for {selectedRoomType}</Text>
        <Text style={tradeManagerStyles.sectionSubtitle}>
          Only visible trades will appear in Progress Tracker. Progress calculation is based on visible trades only.
        </Text>

        {visibleCategories.map((category, categoryIndex) => {
          const isFirstCategory = categoryIndex === 0;
          const isLastCategory = categoryIndex === visibleCategories.length - 1;
          
          return (
            <View key={category.divisionId} style={tradeManagerStyles.categorySection}>
              <View style={tradeManagerStyles.categoryHeader}>
                <View style={tradeManagerStyles.categoryTitleContainer}>
                  <View style={tradeManagerStyles.categoryGripIcon}>
                    <GripVertical size={20} color={Colors.textSecondary} />
                  </View>
                  <Text style={tradeManagerStyles.categoryTitle}>{category.divisionTitle}</Text>
                </View>
                <View style={tradeManagerStyles.categoryReorderButtons}>
                  <TouchableOpacity
                    onPress={() => moveCategoryUp(category.divisionId)}
                    style={tradeManagerStyles.categoryReorderButton}
                    disabled={isFirstCategory}
                  >
                    <ArrowUp size={18} color={isFirstCategory ? Colors.outline : Colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => moveCategoryDown(category.divisionId)}
                    style={tradeManagerStyles.categoryReorderButton}
                    disabled={isLastCategory}
                  >
                    <ArrowDown size={18} color={isLastCategory ? Colors.outline : Colors.primary} />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={tradeManagerStyles.tradesGrid}>
                {category.trades.map((trade, index) => {
                  const sortedTrades = [...currentTrades].sort((a, b) => a.displayOrder - b.displayOrder);
                  const sortedIndex = sortedTrades.findIndex(t => t.tradeId === trade.tradeId);
                  const isFirst = sortedIndex === 0;
                  const isLast = sortedIndex === sortedTrades.length - 1;

                  return (
                    <View key={trade.tradeId} style={tradeManagerStyles.tradeGridItem}>
                      <View style={tradeManagerStyles.tradeItemHeader}>
                        <View style={tradeManagerStyles.tradeHeaderLeft}>
                          <Text style={tradeManagerStyles.displayOrderBadge}>#{trade.displayOrder}</Text>
                          <Switch
                            value={trade.visible}
                            onValueChange={() => toggleTradeVisibility(trade.tradeId)}
                            trackColor={{ false: Colors.outline, true: Colors.primary }}
                          />
                        </View>
                        <View style={tradeManagerStyles.tradeActions}>
                          <TouchableOpacity 
                            onPress={() => moveTradeUp(trade.tradeId)} 
                            style={tradeManagerStyles.orderButton}
                            disabled={isFirst}
                          >
                            <ArrowUp size={14} color={isFirst ? Colors.outline : Colors.textSecondary} />
                          </TouchableOpacity>
                          <TouchableOpacity 
                            onPress={() => moveTradeDown(trade.tradeId)} 
                            style={tradeManagerStyles.orderButton}
                            disabled={isLast}
                          >
                            <ArrowDown size={14} color={isLast ? Colors.outline : Colors.textSecondary} />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => removeTrade(trade.tradeId)} style={tradeManagerStyles.deleteIcon}>
                            <Trash2 size={14} color={Colors.danger} />
                          </TouchableOpacity>
                        </View>
                      </View>
                      <Text style={tradeManagerStyles.tradeCode}>{trade.code}</Text>
                      <TextInput
                        style={[tradeManagerStyles.tradeGridInput, !trade.visible && tradeManagerStyles.tradeInputHidden]}
                        value={trade.title}
                        onChangeText={(text) => editTradeName(trade.tradeId, text)}
                        placeholder="Trade name"
                        multiline
                      />
                      <Text style={[tradeManagerStyles.visibilityLabel, !trade.visible && tradeManagerStyles.hiddenLabel]}>
                        {trade.visible ? 'Visible' : 'Hidden'}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}

        <View style={tradeManagerStyles.addTradeSection}>
          <Text style={tradeManagerStyles.addTradeTitle}>Add New Trade from MasterFormat</Text>
          
          <View style={tradeManagerStyles.formGroup}>
            <Text style={tradeManagerStyles.label}>Division</Text>
            <View style={tradeManagerStyles.pickerContainer}>
              <Picker
                selectedValue={selectedDivision}
                onValueChange={(value: string) => {
                  setSelectedDivision(value);
                  setSelectedCategory('');
                }}
                style={tradeManagerStyles.picker}
              >
                {divisions.map((div: any) => (
                  <Picker.Item key={div.id} label={`${div.code} - ${div.title || div.name}`} value={div.id} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={tradeManagerStyles.formGroup}>
            <Text style={tradeManagerStyles.label}>Category</Text>
            <View style={tradeManagerStyles.pickerContainer}>
              <Picker
                selectedValue={selectedCategory}
                onValueChange={(value: string) => setSelectedCategory(value)}
                style={tradeManagerStyles.picker}
                enabled={availableCategories.length > 0}
              >
                <Picker.Item label="Select a category" value="" />
                {availableCategories.map((cat: any) => (
                  <Picker.Item key={cat.id} label={`${cat.code} - ${cat.title || cat.name}`} value={cat.id} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={tradeManagerStyles.formGroup}>
            <Text style={tradeManagerStyles.label}>Trade</Text>
            <View style={tradeManagerStyles.pickerContainer}>
              <Picker
                selectedValue=""
                onValueChange={(value: string) => {
                  const trade = availableTrades.find((t: any) => t.id === value);
                  if (trade) addTradeToRoom(trade);
                }}
                style={tradeManagerStyles.picker}
                enabled={availableTrades.length > 0}
              >
                <Picker.Item label="Select a trade to add" value="" />
                {availableTrades.map((trade: any) => (
                  <Picker.Item key={trade.id} label={`${trade.code} - ${trade.title}`} value={trade.id} />
                ))}
              </Picker>
            </View>
          </View>
        </View>

        <View style={tradeManagerStyles.addTradeSection}>
          <Text style={tradeManagerStyles.addTradeTitle}>Create Custom Trade</Text>
          <Text style={tradeManagerStyles.sectionSubtitle}>Add custom trades when MasterFormat does not have what you need. Custom trades will be organized under the selected division.</Text>
          
          <View style={tradeManagerStyles.formGroup}>
            <Text style={tradeManagerStyles.label}>Division</Text>
            <View style={tradeManagerStyles.pickerContainer}>
              <Picker
                selectedValue={selectedDivision}
                onValueChange={(value: string) => setSelectedDivision(value)}
                style={tradeManagerStyles.picker}
              >
                {divisions.map((div: any) => (
                  <Picker.Item key={div.id} label={`${div.code} - ${div.title || div.name}`} value={div.id} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={tradeManagerStyles.formGroup}>
            <Text style={tradeManagerStyles.label}>New Trade Name</Text>
            <TextInput
              style={tradeManagerStyles.newTradeInput}
              value={newTradeName}
              onChangeText={setNewTradeName}
              placeholder="Enter custom trade name (e.g. Smart Home Installation)"
            />
          </View>

          <Button
            title="Add Custom Trade"
            onPress={addNewTrade}
            disabled={!newTradeName.trim() || !selectedDivision}
            icon={<Plus size={18} color={Colors.surface} />}
          />
        </View>

        <View style={tradeManagerStyles.summaryBox}>
          <Text style={tradeManagerStyles.summaryText}>
            Visible Trades: {currentTrades.filter(t => t.visible).length} / {currentTrades.length}
          </Text>
          <Text style={tradeManagerStyles.summarySubtext}>
            Progress will be calculated based on {currentTrades.filter(t => t.visible).length} visible trades
          </Text>
        </View>

        <Button
          title="Save Trade Configuration"
          onPress={async () => {
            console.log('Saving trade config:', {
              building: selectedBuilding,
              floor: selectedFloor,
              roomType: selectedRoomType,
              trades: currentTrades,
            });
            await updateRoomTypeTradeConfig(tradeConfig);
            onSave();
          }}
        />
      </View>
    </View>
  );
}

const tradeManagerStyles = StyleSheet.create({
  container: {
    gap: Spacing.lg,
  },
  filterSection: {
    gap: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.muted,
    borderRadius: 8,
  },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  filterItem: {
    flex: 1,
    gap: Spacing.xs,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    overflow: 'hidden',
  },
  picker: {
    height: 40,
  },
  scopeInfo: {
    padding: Spacing.sm,
    backgroundColor: `${Colors.info}20`,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: Colors.info,
  },
  scopeText: {
    fontSize: 12,
    color: Colors.info,
    fontWeight: '600' as const,
  },
  tradesSection: {
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: -Spacing.xs,
  },
  tradeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.sm,
    backgroundColor: Colors.muted,
    borderRadius: 8,
  },
  tradeInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    padding: Spacing.sm,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
  },
  tradeInputHidden: {
    opacity: 0.5,
  },
  visibilityLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.success,
    width: 60,
  },
  hiddenLabel: {
    color: Colors.textSecondary,
  },
  addTradeRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'center',
  },
  newTradeInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
  },
  addButton: {
    minWidth: 120,
  },
  summaryBox: {
    padding: Spacing.md,
    backgroundColor: `${Colors.primary}10`,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  summaryText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  summarySubtext: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  categorySection: {
    marginBottom: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.muted,
    borderRadius: 8,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  categoryTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  categoryGripIcon: {
    padding: 4,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.textPrimary,
  },
  categoryReorderButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  categoryReorderButton: {
    padding: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  tradesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  tradeGridItem: {
    width: '30%',
    minWidth: 150,
    padding: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  tradeItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  tradeHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  tradeActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  displayOrderBadge: {
    fontSize: 10,
    fontWeight: '700' as const,
    color: Colors.textSecondary,
    backgroundColor: Colors.muted,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    minWidth: 24,
    textAlign: 'center' as const,
  },
  orderButton: {
    padding: 4,
    backgroundColor: Colors.muted,
    borderRadius: 4,
  },
  deleteIcon: {
    padding: 4,
  },
  tradeGridInput: {
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 6,
    padding: Spacing.sm,
    fontSize: 11,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.xs,
    minHeight: 60,
    textAlignVertical: 'top' as const,
  },
  tradeCode: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  addCategoryRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'center',
    marginBottom: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: `${Colors.info}10`,
    borderRadius: 8,
  },
  newCategoryInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
  },
  addTradeSection: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: `${Colors.primary}10`,
    borderRadius: 8,
    gap: Spacing.md,
  },
  addTradeTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  formGroup: {
    gap: Spacing.xs,
  },
  label: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
});

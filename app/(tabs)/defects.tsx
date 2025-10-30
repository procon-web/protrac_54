import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Platform } from 'react-native';
import { useState, useRef } from 'react';
import { AlertTriangle, X, Mic, QrCode, ChevronDown, FileText, Filter } from 'lucide-react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Audio } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Header from '@/components/Header';
import DatePicker from '@/components/DatePicker';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { MOCK_COMPANIES } from '@/utils/mockData';
import ReportConfigModal from '@/components/ReportConfigModal';
import { ReportConfig } from '@/utils/reportGeneration';
import { generateAndSharePDF } from '@/utils/pdfGeneration';

type Defect = {
  id: string;
  title: string;
  description?: string;
  location: string;
  buildingId?: string;
  floorId?: string;
  roomId?: string;
  status: 'open' | 'in_progress' | 'closed' | 'rejected';
  severity: 'low' | 'medium' | 'high';
  assignedTo: string;
  assignedToId?: string;
  dueDate: string;
  createdAt?: string;
  photos?: string[];
  trade?: string;
  responses?: {
    id: string;
    user: string;
    message: string;
    timestamp: string;
  }[];
};

export default function DefectsScreen() {
  const { buildings, tradeCategories } = useApp();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [selectedDefect, setSelectedDefect] = useState<Defect | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    severity: 'medium' as 'low' | 'medium' | 'high',
    trade: '',
    buildingId: '',
    floorId: '',
    roomId: '',
    assignedTo: '',
    dueDate: new Date().toISOString().split('T')[0],
    photos: [] as string[],
  });

  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showContractorPicker, setShowContractorPicker] = useState(false);
  const [showSeverityPicker, setShowSeverityPicker] = useState(false);
  const [showTradePicker, setShowTradePicker] = useState(false);
  const [showBuildingPicker, setShowBuildingPicker] = useState(false);
  const [showFloorPicker, setShowFloorPicker] = useState(false);
  const [showRoomPicker, setShowRoomPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isRecordingTitle, setIsRecordingTitle] = useState(false);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [showReportConfig, setShowReportConfig] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [selectedType, setSelectedType] = useState<'all' | 'defect' | 'punchlist'>('all');

  const mockDefects: Defect[] = [
    {
      id: '1',
      title: 'Leaking Pipe in Restroom',
      description: 'Water leaking from pipe connection under sink',
      location: 'Building A / 2nd Floor / Room 203',
      status: 'open',
      severity: 'high',
      assignedTo: 'John Smith (Plumbing Co.)',
      dueDate: '2025-10-20',
      createdAt: '2025-10-14',
      trade: 'Plumbing',
      photos: [],
      responses: [
        {
          id: 'r1',
          user: 'Site Manager',
          message: 'Defect logged. Please address urgently.',
          timestamp: '2025-10-14 09:00',
        },
      ],
    },
    {
      id: '2',
      title: 'Cracked Window Pane',
      description: 'Large crack in window glass',
      location: 'Building A / 1st Floor / Room 101',
      status: 'in_progress',
      severity: 'medium',
      assignedTo: 'Jane Doe (Glazing Inc.)',
      dueDate: '2025-10-18',
      createdAt: '2025-10-13',
      trade: 'Glazing',
      photos: [],
      responses: [],
    },
    {
      id: '3',
      title: 'Paint Peeling on Wall',
      description: 'Paint peeling in multiple areas',
      location: 'Building B / Ground Floor / Room 101',
      status: 'closed',
      severity: 'low',
      assignedTo: 'Bob Wilson (Painters Ltd.)',
      dueDate: '2025-10-15',
      createdAt: '2025-10-12',
      trade: 'Painting',
      photos: [],
      responses: [],
    },
  ];

  const [defects] = useState(mockDefects);

  const filteredDefects = defects.filter(defect => {
    if (selectedType === 'all') return true;
    return selectedType === 'punchlist';
  });

  const contractors = MOCK_COMPANIES.filter(c => c.type === 'contractor');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return Colors.danger;
      case 'in_progress':
        return Colors.warning;
      case 'closed':
        return Colors.success;
      case 'rejected':
        return '#FF6B00';
      default:
        return Colors.textSecondary;
    }
  };

  const formatDateForDisplay = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return Colors.danger;
      case 'medium':
        return Colors.warning;
      case 'low':
        return Colors.info;
      default:
        return Colors.textSecondary;
    }
  };

  const handleDefectPress = (defect: Defect) => {
    setSelectedDefect(defect);
  };

  const handleCloseDetail = () => {
    setSelectedDefect(null);
  };

  const handleCreateDefect = () => {
    setShowCreateModal(true);
  };

  const handleCloseCreate = () => {
    setShowCreateModal(false);
    setFormData({
      title: '',
      description: '',
      severity: 'medium',
      trade: '',
      buildingId: '',
      floorId: '',
      roomId: '',
      assignedTo: '',
      dueDate: new Date().toISOString().split('T')[0],
      photos: [],
    });
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets) {
      const newPhotos = result.assets.map(asset => asset.uri);
      setFormData(prev => ({
        ...prev,
        photos: [...prev.photos, ...newPhotos].slice(0, 8),
      }));
    }
  };

  const handleTakePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setFormData(prev => ({
        ...prev,
        photos: [...prev.photos, result.assets[0].uri].slice(0, 8),
      }));
    }
  };

  const handleRemovePhoto = (index: number) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }));
  };

  const handleSaveDefect = () => {
    console.log('Saving defect with data:', formData);
    
    if (!formData.title || !formData.assignedTo || !formData.dueDate) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }
    
    console.log('Defect saved successfully');
    Alert.alert('Success', 'Defect created successfully');
    handleCloseCreate();
  };

  const handleStartRecording = async (forTitle: boolean = false) => {
    try {
      console.log('Requesting audio permissions...');
      const permission = await Audio.requestPermissionsAsync();
      
      if (!permission.granted) {
        Alert.alert('Permission Required', 'Please grant microphone permission to use speech-to-text');
        return;
      }

      if (Platform.OS !== 'web') {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
        });
      }

      console.log('Starting recording...');
      const recording = new Audio.Recording();
      
      await recording.prepareToRecordAsync({
        android: {
          extension: '.m4a',
          outputFormat: Audio.AndroidOutputFormat.MPEG_4,
          audioEncoder: Audio.AndroidAudioEncoder.AAC,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
        },
        ios: {
          extension: '.wav',
          outputFormat: Audio.IOSOutputFormat.LINEARPCM,
          audioQuality: Audio.IOSAudioQuality.HIGH,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        web: {
          mimeType: 'audio/webm',
          bitsPerSecond: 128000,
        },
      });
      
      await recording.startAsync();
      recordingRef.current = recording;
      if (forTitle) {
        setIsRecordingTitle(true);
      } else {
        setIsRecording(true);
      }
      console.log('Recording started');
    } catch (err) {
      console.error('Failed to start recording:', err);
      Alert.alert('Error', 'Failed to start recording');
    }
  };

  const handleStopRecording = async (forTitle: boolean = false) => {
    try {
      if (!recordingRef.current) {
        console.log('No recording to stop');
        return;
      }
      
      const recording = recordingRef.current;
      
      console.log('Stopping recording...');
      
      if (forTitle) {
        setIsRecordingTitle(false);
      } else {
        setIsRecording(false);
      }
      recordingRef.current = null;
      
      const uri = recording.getURI();
      console.log('Recording URI:', uri);
      
      await recording.stopAndUnloadAsync();
      
      if (Platform.OS !== 'web') {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
        });
      }
      
      console.log('Recording stopped successfully');
      
      if (uri) {
        await transcribeAudio(uri, forTitle);
      }
    } catch (err) {
      console.error('Failed to stop recording:', err);
      Alert.alert('Error', 'Failed to stop recording');
      if (forTitle) {
        setIsRecordingTitle(false);
      } else {
        setIsRecording(false);
      }
      recordingRef.current = null;
    }
  };

  const transcribeAudio = async (uri: string, forTitle: boolean = false) => {
    try {
      console.log('Transcribing audio...');
      const formDataUpload = new FormData();
      
      if (Platform.OS === 'web') {
        const response = await fetch(uri);
        const blob = await response.blob();
        formDataUpload.append('audio', blob, 'recording.webm');
      } else {
        const uriParts = uri.split('.');
        const fileType = uriParts[uriParts.length - 1];
        formDataUpload.append('audio', {
          uri,
          name: `recording.${fileType}`,
          type: `audio/${fileType}`,
        } as any);
      }

      const response = await fetch('https://toolkit.rork.com/stt/transcribe/', {
        method: 'POST',
        body: formDataUpload,
      });

      if (!response.ok) {
        throw new Error('Transcription failed');
      }

      const data = await response.json();
      console.log('Transcription result:', data);
      
      if (forTitle) {
        setFormData(prev => ({
          ...prev,
          title: prev.title ? `${prev.title} ${data.text}` : data.text,
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          description: prev.description ? `${prev.description} ${data.text}` : data.text,
        }));
      }
      
      Alert.alert('Success', 'Speech converted to text');
    } catch (err) {
      console.error('Transcription error:', err);
      Alert.alert('Error', 'Failed to transcribe audio');
    }
  };

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    console.log('QR Code scanned:', data);
    setShowQRScanner(false);
    
    try {
      const qrData = JSON.parse(data);
      
      if (qrData.buildingId && qrData.floorId && qrData.roomId) {
        const building = buildings.find(b => b.id === qrData.buildingId);
        const floor = building?.floors.find(f => f.id === qrData.floorId);
        const room = floor?.rooms.find(r => r.id === qrData.roomId);
        
        if (building && floor && room) {
          setFormData(prev => ({
            ...prev,
            buildingId: building.id,
            floorId: floor.id,
            roomId: room.id,
          }));
          Alert.alert('Success', `Location set to ${building.name} - ${floor.name} - ${room.name}`);
        } else {
          Alert.alert('Error', 'Invalid location data in QR code');
        }
      } else {
        Alert.alert('Error', 'Invalid QR code format');
      }
    } catch (err) {
      console.error('QR parse error:', err);
      Alert.alert('Error', 'Failed to parse QR code');
    }
  };

  const handleStatusChange = (newStatus: 'open' | 'closed' | 'rejected') => {
    if (!selectedDefect) return;
    
    console.log(`Changing defect ${selectedDefect.id} status to ${newStatus}`);
    Alert.alert('Success', `Defect status changed to ${newStatus}`);
    handleCloseDetail();
  };

  const canChangeStatus = user?.role === 'superuser' || user?.role === 'admin' || user?.role === 'engineer';

  const handleGenerateReport = async (config: ReportConfig, selectedIds: string[]) => {
    try {
      console.log('Generating defects report with config:', config);
      console.log('Selected IDs:', selectedIds);
      
      const selectedDefects = defects.filter(d => selectedIds.includes(d.id));
      
      if (selectedDefects.length === 0) {
        Alert.alert('Error', 'No defects selected');
        return;
      }
      
      const reportData = {
        title: 'Defects Report',
        reportNumber: `DEFECT-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`,
        date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
        projectName: 'Current Project',
        companyName: 'ProTrac Systems',
        items: selectedDefects.map(defect => ({
          title: defect.title,
          description: defect.description,
          status: defect.status,
          severity: defect.severity,
          location: defect.location,
          assignedTo: defect.assignedTo,
          dueDate: defect.dueDate,
          trade: defect.trade,
          photos: defect.photos || [],
          responses: defect.responses || [],
        })),
        summary: {
          total: selectedDefects.length,
          open: selectedDefects.filter(d => d.status === 'open').length,
          in_progress: selectedDefects.filter(d => d.status === 'in_progress').length,
          closed: selectedDefects.filter(d => d.status === 'closed').length,
        },
        metadata: {
          generatedBy: user?.name || 'User',
          generatedAt: new Date().toLocaleString(),
          location: selectedBuilding?.name || 'All Locations',
        },
      };

      await generateAndSharePDF(reportData, config, user?.name);
      
      Alert.alert('Success', `Professional PDF report generated successfully with ${selectedDefects.length} defects`);
    } catch (error) {
      console.error('Report generation error:', error);
      Alert.alert('Error', 'Failed to generate report: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  const selectedBuilding = buildings.find(b => b.id === formData.buildingId);
  const selectedFloor = selectedBuilding?.floors.find(f => f.id === formData.floorId);
  const selectedRoom = selectedFloor?.rooms.find(r => r.id === formData.roomId);
  const selectedTrade = tradeCategories
    .flatMap(div => div.categories)
    .flatMap(cat => cat.trades)
    .find(t => t.id === formData.trade);
  const selectedContractor = contractors.find(c => c.id === formData.assignedTo);

  return (
    <View style={styles.container}>
      <Header title="Defect Tracker" />
      
      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <View style={styles.toolbar}>
          <View style={styles.toolbarButtons}>
            <Button
              title={t.defects.logNewDefect}
              onPress={handleCreateDefect}
            />
            <Pressable
              style={styles.exportButton}
              onPress={() => setShowReportConfig(true)}
            >
              <FileText size={20} color={Colors.primary} />
              <Text style={styles.exportButtonText}>Export Report</Text>
            </Pressable>
          </View>
          <Pressable
            style={styles.filterButton}
            onPress={() => setShowFilterMenu(true)}
          >
            <Filter size={20} color={Colors.primary} />
            <Text style={styles.filterButtonText}>Filter</Text>
            {selectedType !== 'all' && <View style={styles.filterBadge} />}
          </Pressable>
        </View>

        <View style={styles.header}>
          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {defects.filter(d => d.status === 'open').length}
              </Text>
              <Text style={styles.statLabel}>{t.defects.open}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {defects.filter(d => d.status === 'in_progress').length}
              </Text>
              <Text style={styles.statLabel}>{t.defects.inProgress}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {defects.filter(d => d.status === 'closed').length}
              </Text>
              <Text style={styles.statLabel}>{t.defects.closed}</Text>
            </View>
          </View>
        </View>

        <View style={styles.defectsList}>
          {filteredDefects.map((defect) => (
            <Card
              key={defect.id}
              style={styles.defectCard}
              onPress={() => handleDefectPress(defect)}
              testID={`defect-${defect.id}`}
            >
              <View style={styles.defectHeader}>
                <View style={styles.defectTitleRow}>
                  <AlertTriangle size={20} color={getSeverityColor(defect.severity)} />
                  <Text style={styles.defectTitle}>{defect.title}</Text>
                </View>
                <View style={styles.badges}>
                  <View style={[styles.badge, { backgroundColor: `${getStatusColor(defect.status)}20` }]}>
                    <Text style={[styles.badgeText, { color: getStatusColor(defect.status) }]}>
                      {defect.status.replace('_', ' ')}
                    </Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: `${getSeverityColor(defect.severity)}20` }]}>
                    <Text style={[styles.badgeText, { color: getSeverityColor(defect.severity) }]}>
                      {defect.severity}
                    </Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.defectInfo}>
                <Text style={styles.infoLabel}>Location:</Text>
                <Text style={styles.infoValue}>{defect.location}</Text>
              </View>
              
              <View style={styles.defectInfo}>
                <Text style={styles.infoLabel}>Assigned to:</Text>
                <Text style={styles.infoValue}>{defect.assignedTo}</Text>
              </View>
              
              <View style={styles.defectInfo}>
                <Text style={styles.infoLabel}>Due date:</Text>
                <Text style={styles.infoValue}>{formatDateForDisplay(defect.dueDate)}</Text>
              </View>
              
              {defect.createdAt && (
                <View style={styles.defectInfo}>
                  <Text style={styles.infoLabel}>Created:</Text>
                  <Text style={styles.infoValue}>{formatDateForDisplay(defect.createdAt)}</Text>
                </View>
              )}
            </Card>
          ))}
        </View>
      </ScrollView>

      {/* Detail Modal */}
      <Modal
        visible={!!selectedDefect}
        animationType="slide"
        onRequestClose={handleCloseDetail}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View style={styles.modalHeaderContent}>
              <Text style={styles.modalTitle}>{selectedDefect?.title}</Text>
              <View style={styles.modalBadges}>
                <View style={[styles.badge, { backgroundColor: `${getStatusColor(selectedDefect?.status || '')}20` }]}>
                  <Text style={[styles.badgeText, { color: getStatusColor(selectedDefect?.status || '') }]}>
                    {selectedDefect?.status.replace('_', ' ')}
                  </Text>
                </View>
                <View style={[styles.badge, { backgroundColor: `${getSeverityColor(selectedDefect?.severity || '')}20` }]}>
                  <Text style={[styles.badgeText, { color: getSeverityColor(selectedDefect?.severity || '') }]}>
                    {selectedDefect?.severity}
                  </Text>
                </View>
              </View>
            </View>
            <Pressable onPress={handleCloseDetail} testID="close-detail">
              <X size={24} color={Colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView style={styles.modalContent}>
            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>Description</Text>
              <Text style={styles.detailValue}>{selectedDefect?.description || 'No description provided'}</Text>
            </Card>

            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>Location</Text>
              <Text style={styles.detailValue}>{selectedDefect?.location}</Text>
            </Card>

            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>Trade</Text>
              <Text style={styles.detailValue}>{selectedDefect?.trade || 'N/A'}</Text>
            </Card>

            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>Assigned To</Text>
              <Text style={styles.detailValue}>{selectedDefect?.assignedTo}</Text>
            </Card>

            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>Due Date</Text>
              <Text style={styles.detailValue}>{formatDateForDisplay(selectedDefect?.dueDate || '')}</Text>
            </Card>

            {selectedDefect?.photos && selectedDefect.photos.length > 0 && (
              <Card style={styles.detailSection}>
                <Text style={styles.detailLabel}>Photos</Text>
                <View style={styles.photoGrid}>
                  {selectedDefect.photos.map((photo, index) => (
                    <Image key={index} source={{ uri: photo }} style={styles.photoThumb} />
                  ))}
                </View>
              </Card>
            )}

            <Text style={styles.sectionTitle}>Activity Log</Text>
            {selectedDefect?.responses && selectedDefect.responses.length > 0 ? (
              selectedDefect.responses.map((response) => (
                <Card key={response.id} style={styles.responseCard}>
                  <Text style={styles.responseUser}>{response.user}</Text>
                  <Text style={styles.responseMessage}>{response.message}</Text>
                  <Text style={styles.responseTime}>{response.timestamp}</Text>
                </Card>
              ))
            ) : (
              <Card style={styles.responseCard}>
                <Text style={styles.noResponses}>No activity yet</Text>
              </Card>
            )}
          </ScrollView>

          {canChangeStatus && (
            <View style={styles.statusSection}>
              <Text style={styles.statusSectionTitle}>Change Status</Text>
              <View style={styles.statusButtons}>
                <Pressable
                  style={[
                    styles.statusButton,
                    selectedDefect?.status === 'open' && styles.statusButtonActive,
                    { borderColor: Colors.danger },
                  ]}
                  onPress={() => handleStatusChange('open')}
                >
                  <Text
                    style={[
                      styles.statusButtonText,
                      selectedDefect?.status === 'open' && { color: Colors.danger },
                    ]}
                  >
                    Open
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.statusButton,
                    selectedDefect?.status === 'closed' && styles.statusButtonActive,
                    { borderColor: Colors.success },
                  ]}
                  onPress={() => handleStatusChange('closed')}
                >
                  <Text
                    style={[
                      styles.statusButtonText,
                      selectedDefect?.status === 'closed' && { color: Colors.success },
                    ]}
                  >
                    Closed
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.statusButton,
                    selectedDefect?.status === 'rejected' && styles.statusButtonActive,
                    { borderColor: '#FF6B00' },
                  ]}
                  onPress={() => handleStatusChange('rejected')}
                >
                  <Text
                    style={[
                      styles.statusButtonText,
                      selectedDefect?.status === 'rejected' && { color: '#FF6B00' },
                    ]}
                  >
                    Rejected
                  </Text>
                </Pressable>
              </View>
            </View>
          )}

          <View style={styles.modalFooter}>
            <Button
              title="Close"
              onPress={handleCloseDetail}
              variant="outline"
              fullWidth
            />
          </View>
        </View>
      </Modal>

      {/* Create Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        onRequestClose={handleCloseCreate}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t.defects.logNewDefect}</Text>
            <Pressable onPress={handleCloseCreate} testID="close-create">
              <X size={24} color={Colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.formSection}>
              <Text style={styles.formLabel}>{t.common.title}</Text>
              <View style={styles.textAreaContainer}>
                <TextInput
                  style={styles.formInput}
                  placeholder={t.defects.briefDescription}
                  placeholderTextColor={Colors.textSecondary}
                  value={formData.title}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
                />
                <Pressable
                  style={styles.micButton}
                  onPress={() => {
                    if (isRecordingTitle) {
                      handleStopRecording(true);
                    } else {
                      handleStartRecording(true);
                    }
                  }}
                >
                  <Mic 
                    size={20} 
                    color={isRecordingTitle ? Colors.danger : Colors.textSecondary} 
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>{t.defects.severity}</Text>
              <Pressable
                style={styles.pickerButton}
                onPress={() => setShowSeverityPicker(true)}
              >
                <Text style={[styles.pickerButtonText, !formData.severity && styles.placeholderText]}>
                  {formData.severity ? (formData.severity === 'low' ? t.defects.low : formData.severity === 'medium' ? t.defects.medium : t.defects.high) : t.defects.selectSeverity}
                </Text>
                <ChevronDown size={20} color={Colors.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>{t.defects.selectTrade}</Text>
              <Pressable
                style={styles.pickerButton}
                onPress={() => setShowTradePicker(true)}
              >
                <Text style={[styles.pickerButtonText, !formData.trade && styles.placeholderText]}>
                  {selectedTrade?.title || t.defects.selectTrade}
                </Text>
                <ChevronDown size={20} color={Colors.textSecondary} />
              </Pressable>
            </View>

            <Text style={styles.sectionSubtitle}>{t.defects.selectBuilding}</Text>
            <View style={styles.locationRow}>
              <View style={styles.locationColumn}>
                <Pressable
                  style={styles.pickerButton}
                  onPress={() => setShowBuildingPicker(true)}
                >
                  <Text style={[styles.pickerButtonText, !formData.buildingId && styles.placeholderText]}>
                    {selectedBuilding?.name || 'Select...'}
                  </Text>
                  <ChevronDown size={20} color={Colors.textSecondary} />
                </Pressable>
              </View>
              <View style={styles.locationColumn}>
                <Pressable
                  style={styles.pickerButton}
                  onPress={() => {
                    if (!formData.buildingId) {
                      Alert.alert('Select Building First', 'Please select a building before selecting a floor');
                      return;
                    }
                    setShowFloorPicker(true);
                  }}
                  disabled={!formData.buildingId}
                >
                  <Text style={[styles.pickerButtonText, !formData.floorId && styles.placeholderText]}>
                    {selectedFloor?.name || 'Select...'}
                  </Text>
                  <ChevronDown size={20} color={Colors.textSecondary} />
                </Pressable>
              </View>
              <View style={styles.locationColumn}>
                <Pressable
                  style={styles.pickerButton}
                  onPress={() => {
                    if (!formData.floorId) {
                      Alert.alert('Select Floor First', 'Please select a floor before selecting a room');
                      return;
                    }
                    setShowRoomPicker(true);
                  }}
                  disabled={!formData.floorId}
                >
                  <Text style={[styles.pickerButtonText, !formData.roomId && styles.placeholderText]}>
                    {selectedRoom?.name || 'Select...'}
                  </Text>
                  <ChevronDown size={20} color={Colors.textSecondary} />
                </Pressable>
              </View>
              <Pressable
                style={styles.qrScanSquareButton}
                onPress={async () => {
                  if (!cameraPermission?.granted) {
                    const result = await requestCameraPermission();
                    if (!result.granted) {
                      Alert.alert('Permission Required', 'Camera permission is required to scan QR codes');
                      return;
                    }
                  }
                  setShowQRScanner(true);
                }}
              >
                <QrCode size={24} color={Colors.surface} />
              </Pressable>
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>{t.common.description}</Text>
              <View style={styles.textAreaContainer}>
                <TextInput
                  style={[styles.formInput, styles.textArea]}
                  placeholder={t.defects.detailedDescription}
                  placeholderTextColor={Colors.textSecondary}
                  multiline
                  numberOfLines={4}
                  value={formData.description}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
                />
                <Pressable
                  style={styles.micButton}
                  onPress={() => {
                    if (isRecording) {
                      handleStopRecording();
                    } else {
                      handleStartRecording();
                    }
                  }}
                >
                  <Mic 
                    size={20} 
                    color={isRecording ? Colors.danger : Colors.textSecondary} 
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>{t.common.attachments} (up to 8)</Text>
              <View style={styles.attachmentActions}>
                <Pressable style={styles.attachmentButton} onPress={handlePickImage}>
                  <Text style={styles.attachmentButtonText}>{t.defects.selectFiles}</Text>
                </Pressable>
                <Pressable style={styles.attachmentButton} onPress={handleTakePhoto}>
                  <Text style={styles.attachmentButtonText}>{t.defects.useCamera}</Text>
                </Pressable>
              </View>
              {formData.photos.length > 0 && (
                <View style={styles.photoGrid}>
                  {formData.photos.map((photo, index) => (
                    <View key={index} style={styles.photoContainer}>
                      <Image source={{ uri: photo }} style={styles.photoThumb} />
                      <Pressable
                        style={styles.photoRemove}
                        onPress={() => handleRemovePhoto(index)}
                      >
                        <X size={16} color={Colors.surface} />
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>{t.defects.assignCompany}</Text>
              <Pressable
                style={styles.pickerButton}
                onPress={() => setShowContractorPicker(true)}
              >
                <Text style={[styles.pickerButtonText, !formData.assignedTo && styles.placeholderText]}>
                  {selectedContractor?.name || t.defects.assignTo}
                </Text>
                <ChevronDown size={20} color={Colors.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>{t.common.dueDate}</Text>
              <DatePicker
                value={formData.dueDate}
                onChange={(date) => setFormData(prev => ({ ...prev, dueDate: date }))}
                placeholder="Select Date"
                testID="due-date-picker"
              />
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <View style={styles.footerButton}>
              <Button
                title={t.common.cancel}
                onPress={handleCloseCreate}
                variant="outline"
                fullWidth
              />
            </View>
            <View style={styles.footerButton}>
              <Button
                title={t.defects.saveDefect}
                onPress={handleSaveDefect}
                fullWidth
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* QR Scanner Modal */}
      <Modal
        visible={showQRScanner}
        animationType="slide"
        onRequestClose={() => setShowQRScanner(false)}
      >
        <View style={styles.scannerContainer}>
          <View style={styles.scannerHeader}>
            <Text style={styles.scannerTitle}>Scan QR Code</Text>
            <Pressable onPress={() => setShowQRScanner(false)}>
              <X size={24} color={Colors.textPrimary} />
            </Pressable>
          </View>
          <CameraView
            style={styles.camera}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: ['qr'],
            }}
            onBarcodeScanned={handleBarcodeScanned}
          />
          <View style={styles.scannerFooter}>
            <Text style={styles.scannerInstructions}>
              Position the QR code within the frame
            </Text>
          </View>
        </View>
      </Modal>

      {/* Severity Picker Modal */}
      <Modal
        visible={showSeverityPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSeverityPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowSeverityPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.defects.selectSeverity}</Text>
            <ScrollView style={styles.pickerScroll}>
              {(['low', 'medium', 'high'] as const).map(severity => (
                <Pressable
                  key={severity}
                  style={styles.pickerItem}
                  onPress={() => {
                    setFormData(prev => ({ ...prev, severity }));
                    setShowSeverityPicker(false);
                  }}
                >
                  <Text style={styles.pickerItemText}>
                    {severity === 'low' ? t.defects.low : severity === 'medium' ? t.defects.medium : t.defects.high}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      {/* Trade Picker Modal */}
      <Modal
        visible={showTradePicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTradePicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowTradePicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.defects.selectTrade}</Text>
            <ScrollView style={styles.pickerScroll}>
              {tradeCategories.map(division => (
                <View key={division.id}>
                  {division.categories.map(category => (
                    <View key={category.id}>
                      <Text style={styles.pickerCategoryTitle}>{category.title}</Text>
                      {category.trades.map(trade => (
                        <Pressable
                          key={trade.id}
                          style={styles.pickerItem}
                          onPress={() => {
                            setFormData(prev => ({ ...prev, trade: trade.id }));
                            setShowTradePicker(false);
                          }}
                        >
                          <Text style={styles.pickerItemText}>{trade.title}</Text>
                        </Pressable>
                      ))}
                    </View>
                  ))}
                </View>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      {/* Building Picker Modal */}
      <Modal
        visible={showBuildingPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowBuildingPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowBuildingPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.defects.selectBuilding}</Text>
            <ScrollView style={styles.pickerScroll}>
              {buildings.map(building => (
                <Pressable
                  key={building.id}
                  style={styles.pickerItem}
                  onPress={() => {
                    setFormData(prev => ({ 
                      ...prev, 
                      buildingId: building.id,
                      floorId: '',
                      roomId: '',
                    }));
                    setShowBuildingPicker(false);
                  }}
                >
                  <Text style={styles.pickerItemText}>{building.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      {/* Floor Picker Modal */}
      <Modal
        visible={showFloorPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFloorPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowFloorPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.defects.selectFloor}</Text>
            <ScrollView style={styles.pickerScroll}>
              {selectedBuilding?.floors.map(floor => (
                <Pressable
                  key={floor.id}
                  style={styles.pickerItem}
                  onPress={() => {
                    setFormData(prev => ({ 
                      ...prev, 
                      floorId: floor.id,
                      roomId: '',
                    }));
                    setShowFloorPicker(false);
                  }}
                >
                  <Text style={styles.pickerItemText}>{floor.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      {/* Room Picker Modal */}
      <Modal
        visible={showRoomPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRoomPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowRoomPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.defects.selectRoom}</Text>
            <ScrollView style={styles.pickerScroll}>
              {selectedFloor?.rooms.map(room => (
                <Pressable
                  key={room.id}
                  style={styles.pickerItem}
                  onPress={() => {
                    setFormData(prev => ({ ...prev, roomId: room.id }));
                    setShowRoomPicker(false);
                  }}
                >
                  <Text style={styles.pickerItemText}>{room.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      {/* Contractor Picker Modal */}
      <Modal
        visible={showContractorPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowContractorPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowContractorPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.defects.selectContractor}</Text>
            <ScrollView style={styles.pickerScroll}>
              {contractors.map(contractor => (
                <Pressable
                  key={contractor.id}
                  style={styles.pickerItem}
                  onPress={() => {
                    setFormData(prev => ({ ...prev, assignedTo: contractor.id }));
                    setShowContractorPicker(false);
                  }}
                >
                  <Text style={styles.pickerItemText}>{contractor.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      <ReportConfigModal
        visible={showReportConfig}
        onClose={() => setShowReportConfig(false)}
        onGenerate={handleGenerateReport}
        availableItems={defects.map(d => ({
          id: d.id,
          title: d.title,
          status: d.status,
          severity: d.severity,
        }))}
      />

      {/* Filter Menu Modal */}
      <Modal
        visible={showFilterMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFilterMenu(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowFilterMenu(false)}>
          <View style={styles.filterMenuModal}>
            <Text style={styles.filterMenuTitle}>Filter by Type</Text>
            <View style={styles.filterMenuOptions}>
              <Pressable
                style={[
                  styles.filterMenuOption,
                  selectedType === 'all' && styles.filterMenuOptionActive,
                ]}
                onPress={() => {
                  setSelectedType('all');
                  setShowFilterMenu(false);
                }}
              >
                <Text
                  style={[
                    styles.filterMenuOptionText,
                    selectedType === 'all' && styles.filterMenuOptionTextActive,
                  ]}
                >
                  All Items
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.filterMenuOption,
                  selectedType === 'defect' && styles.filterMenuOptionActive,
                ]}
                onPress={() => {
                  setSelectedType('defect');
                  setShowFilterMenu(false);
                }}
              >
                <Text
                  style={[
                    styles.filterMenuOptionText,
                    selectedType === 'defect' && styles.filterMenuOptionTextActive,
                  ]}
                >
                  Defects
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.filterMenuOption,
                  selectedType === 'punchlist' && styles.filterMenuOptionActive,
                ]}
                onPress={() => {
                  setSelectedType('punchlist');
                  setShowFilterMenu(false);
                }}
              >
                <Text
                  style={[
                    styles.filterMenuOptionText,
                    selectedType === 'punchlist' && styles.filterMenuOptionTextActive,
                  ]}
                >
                  Punchlists
                </Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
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
  },
  toolbar: {
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  toolbarButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  filterBadge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.danger,
    position: 'absolute',
    top: 4,
    right: 4,
  },
  exportButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  header: {
    marginBottom: Spacing.xl,
  },
  stats: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  statItem: {
    flex: 1,
    backgroundColor: Colors.surface,
    padding: Spacing.lg,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  defectsList: {
    gap: Spacing.lg,
  },
  defectCard: {
    gap: Spacing.md,
  },
  defectHeader: {
    gap: Spacing.sm,
  },
  defectTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  defectTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  badges: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  badge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600' as const,
    textTransform: 'capitalize' as const,
  },
  defectInfo: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  infoLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    minWidth: 90,
  },
  infoValue: {
    flex: 1,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  modalHeaderContent: {
    flex: 1,
    marginRight: Spacing.md,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  modalBadges: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  modalContent: {
    flex: 1,
    padding: Spacing.lg,
  },
  detailSection: {
    marginBottom: Spacing.md,
  },
  detailLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  detailValue: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  responseCard: {
    marginBottom: Spacing.md,
  },
  responseUser: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  responseMessage: {
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  responseTime: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  noResponses: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontStyle: 'italic' as const,
  },
  formSection: {
    marginBottom: Spacing.lg,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  formInput: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
  },
  textArea: {
    height: 100,
    paddingTop: Spacing.md,
    paddingRight: 48,
    textAlignVertical: 'top',
  },
  severityButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  severityButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderWidth: 2,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  severityButtonActive: {
    backgroundColor: Colors.muted,
  },
  severityButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
    textTransform: 'capitalize' as const,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
  },
  pickerButtonText: {
    flex: 1,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  locationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  qrScanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: `${Colors.primary}15`,
  },
  qrScanButtonText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  textAreaContainer: {
    position: 'relative',
  },
  micButton: {
    position: 'absolute',
    right: Spacing.sm,
    bottom: Spacing.sm,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  statusSection: {
    padding: Spacing.lg,
    backgroundColor: Colors.muted,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  statusSectionTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  statusButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statusButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderWidth: 2,
    borderRadius: radius.sm,
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  statusButtonActive: {
    backgroundColor: Colors.muted,
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
  },
  scannerContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scannerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  scannerTitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  camera: {
    flex: 1,
  },
  scannerFooter: {
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  scannerInstructions: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerModal: {
    backgroundColor: Colors.surface,
    borderRadius: radius.md,
    padding: Spacing.lg,
    width: '80%',
    maxWidth: 400,
    maxHeight: '70%',
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  pickerScroll: {
    maxHeight: 400,
  },
  pickerItem: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  pickerItemText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
  },
  dateButtonText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  photoActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  photoActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 44,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
  },
  photoActionText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  photoContainer: {
    position: 'relative',
  },
  photoThumb: {
    width: 80,
    height: 80,
    borderRadius: radius.sm,
    backgroundColor: Colors.muted,
  },
  photoRemove: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  footerButton: {
    flex: 1,
  },
  placeholderText: {
    color: Colors.textSecondary,
  },
  sectionSubtitle: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  locationRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  locationColumn: {
    flex: 1,
  },
  qrScanSquareButton: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachmentActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    borderStyle: 'dashed',
  },
  attachmentButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  attachmentButtonText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.textPrimary,
  },
  pickerCategoryTitle: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.muted,
    marginTop: Spacing.sm,
  },
  filterMenuModal: {
    backgroundColor: Colors.surface,
    borderRadius: radius.md,
    padding: Spacing.lg,
    width: '80%',
    maxWidth: 400,
    margin: 'auto',
  },
  filterMenuTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  filterMenuOptions: {
    gap: Spacing.sm,
  },
  filterMenuOption: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: Colors.outline,
    backgroundColor: Colors.surface,
  },
  filterMenuOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  filterMenuOptionText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  filterMenuOptionTextActive: {
    color: Colors.primary,
    fontWeight: '600' as const,
  },
});

import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Platform } from 'react-native';
import { Beaker, X, Mic, QrCode, ChevronDown } from 'lucide-react-native';
import { useState, useRef } from 'react';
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
import { MOCK_COMPANIES, MOCK_TRADE_CATEGORIES } from '@/utils/mockData';

type DesignIssue = {
  id: string;
  rfiNumber?: string;
  title: string;
  description?: string;
  location: string;
  buildingId?: string;
  floorId?: string;
  roomId?: string;
  status: 'open' | 'in_progress' | 'closed' | 'rejected';
  severity: 'low' | 'medium' | 'high';
  discipline: string;
  assignedTo: string;
  assignedToId?: string;
  dueDate: string;
  createdAt?: string;
  photos?: string[];
  responses?: {
    id: string;
    user: string;
    message: string;
    timestamp: string;
  }[];
};

export default function DesignIssuesScreen() {
  const { buildings } = useApp();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [selectedIssue, setSelectedIssue] = useState<DesignIssue | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    severity: 'medium' as 'low' | 'medium' | 'high',
    discipline: '',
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
  const [showDisciplinePicker, setShowDisciplinePicker] = useState(false);
  const [showBuildingPicker, setShowBuildingPicker] = useState(false);
  const [showFloorPicker, setShowFloorPicker] = useState(false);
  const [showRoomPicker, setShowRoomPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isRecordingTitle, setIsRecordingTitle] = useState(false);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const mockIssues: DesignIssue[] = [
    {
      id: '1',
      rfiNumber: 'RFI-2025-001',
      title: 'Structural Beam Conflict with MEP',
      description: 'Structural beam interferes with MEP routing',
      location: 'Building A / 3rd Floor / Room 301',
      status: 'open',
      severity: 'high',
      discipline: 'Structural',
      assignedTo: 'Mike Chen (Engineering Co.)',
      dueDate: '2025-10-22',
      createdAt: '2025-10-14',
      photos: [],
      responses: [],
    },
    {
      id: '2',
      rfiNumber: 'RFI-2025-002',
      title: 'Window Size Discrepancy',
      description: 'Window dimensions do not match approved drawings',
      location: 'Building A / 2nd Floor / Room 205',
      status: 'in_progress',
      severity: 'medium',
      discipline: 'Architectural',
      assignedTo: 'Sarah Lee (Design Studio)',
      dueDate: '2025-10-19',
      createdAt: '2025-10-13',
      photos: [],
      responses: [],
    },
    {
      id: '3',
      rfiNumber: 'RFI-2025-003',
      title: 'HVAC Duct Routing Clarification',
      description: 'Need clarification on duct routing path',
      location: 'Building B / 1st Floor / Room 102',
      status: 'closed',
      severity: 'low',
      discipline: 'MEP',
      assignedTo: 'Tom Brown (MEP Consultants)',
      dueDate: '2025-10-16',
      createdAt: '2025-10-12',
      photos: [],
      responses: [],
    },
  ];

  const [issues] = useState(mockIssues);

  const designManagementCompanies = MOCK_COMPANIES.filter(c => c.type === 'contractor');
  const disciplines = MOCK_TRADE_CATEGORIES.map(cat => cat.title);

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

  const handleIssuePress = (issue: DesignIssue) => {
    setSelectedIssue(issue);
  };

  const handleCloseDetail = () => {
    setSelectedIssue(null);
  };

  const handleCreateIssue = () => {
    setShowCreateModal(true);
  };

  const handleCloseCreate = () => {
    setShowCreateModal(false);
    setFormData({
      title: '',
      description: '',
      severity: 'medium',
      discipline: '',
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

  const generateRFINumber = () => {
    const year = new Date().getFullYear();
    const existingNumbers = issues
      .filter(i => i.rfiNumber?.startsWith(`RFI-${year}`))
      .map(i => parseInt(i.rfiNumber?.split('-')[2] || '0'))
      .sort((a, b) => b - a);
    const nextNumber = (existingNumbers[0] || 0) + 1;
    return `RFI-${year}-${String(nextNumber).padStart(3, '0')}`;
  };

  const handleSaveIssue = () => {
    console.log('Saving design issue with data:', formData);
    
    if (!formData.title || !formData.assignedTo || !formData.dueDate || !formData.discipline) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }
    
    const rfiNumber = generateRFINumber();
    console.log('Design issue saved successfully with RFI number:', rfiNumber);
    Alert.alert('Success', `Design issue created successfully with ${rfiNumber}`);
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
    if (!selectedIssue) return;
    
    console.log(`Changing issue ${selectedIssue.id} status to ${newStatus}`);
    Alert.alert('Success', `Design issue status changed to ${newStatus}`);
    handleCloseDetail();
  };

  const canChangeStatus = user?.role === 'superuser' || user?.role === 'admin' || user?.role === 'engineer';

  const selectedBuilding = buildings.find(b => b.id === formData.buildingId);
  const selectedFloor = selectedBuilding?.floors.find(f => f.id === formData.floorId);
  const selectedRoom = selectedFloor?.rooms.find(r => r.id === formData.roomId);
  const selectedContractor = designManagementCompanies.find(c => c.id === formData.assignedTo);

  return (
    <View style={styles.container}>
      <Header title={t.designIssues.title} />
      
      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <View style={styles.toolbar}>
          <Button
            title={t.designIssues.logNewDesignIssue}
            onPress={handleCreateIssue}
          />
        </View>

        <View style={styles.header}>
          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {issues.filter(d => d.status === 'open').length}
              </Text>
              <Text style={styles.statLabel}>{t.designIssues.open}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {issues.filter(d => d.status === 'in_progress').length}
              </Text>
              <Text style={styles.statLabel}>{t.designIssues.inProgress}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {issues.filter(d => d.status === 'closed').length}
              </Text>
              <Text style={styles.statLabel}>{t.designIssues.closed}</Text>
            </View>
          </View>
        </View>

        <View style={styles.issuesList}>
          {issues.map((issue) => (
            <Card 
              key={issue.id} 
              style={styles.issueCard} 
              testID={`design-issue-${issue.id}`}
              onPress={() => handleIssuePress(issue)}
            >
              <View style={styles.issueHeader}>
                <View style={styles.issueTitleRow}>
                  <Beaker size={20} color={getSeverityColor(issue.severity)} />
                  <Text style={styles.issueTitle}>{issue.title}</Text>
                </View>
                <View style={styles.badges}>
                  <View style={[styles.badge, { backgroundColor: `${getStatusColor(issue.status)}20` }]}>
                    <Text style={[styles.badgeText, { color: getStatusColor(issue.status) }]}>
                      {issue.status === 'open' ? t.designIssues.open : issue.status === 'in_progress' ? t.designIssues.inProgress : issue.status === 'closed' ? t.designIssues.closed : t.designIssues.rejected}
                    </Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: `${getSeverityColor(issue.severity)}20` }]}>
                    <Text style={[styles.badgeText, { color: getSeverityColor(issue.severity) }]}>
                      {issue.severity === 'low' ? t.designIssues.low : issue.severity === 'medium' ? t.designIssues.medium : t.designIssues.high}
                    </Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.issueInfo}>
                <Text style={styles.infoLabel}>{t.designIssues.discipline}:</Text>
                <Text style={styles.infoValue}>{issue.discipline}</Text>
              </View>
              
              <View style={styles.issueInfo}>
                <Text style={styles.infoLabel}>{t.common.location}:</Text>
                <Text style={styles.infoValue}>{issue.location}</Text>
              </View>
              
              <View style={styles.issueInfo}>
                <Text style={styles.infoLabel}>{t.todos.assignedTo}:</Text>
                <Text style={styles.infoValue}>{issue.assignedTo}</Text>
              </View>
              
              <View style={styles.issueInfo}>
                <Text style={styles.infoLabel}>{t.designIssues.rfiNumber}:</Text>
                <Text style={styles.infoValue}>{issue.rfiNumber || 'N/A'}</Text>
              </View>
              
              <View style={styles.issueInfo}>
                <Text style={styles.infoLabel}>{t.common.dueDate}:</Text>
                <Text style={styles.infoValue}>{formatDateForDisplay(issue.dueDate)}</Text>
              </View>
              
              {issue.createdAt && (
                <View style={styles.issueInfo}>
                  <Text style={styles.infoLabel}>{t.common.createdAt}:</Text>
                  <Text style={styles.infoValue}>{formatDateForDisplay(issue.createdAt)}</Text>
                </View>
              )}
            </Card>
          ))}
        </View>
      </ScrollView>

      {/* Detail Modal */}
      <Modal
        visible={!!selectedIssue}
        animationType="slide"
        onRequestClose={handleCloseDetail}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View style={styles.modalHeaderContent}>
              <Text style={styles.modalTitle}>{selectedIssue?.title}</Text>
              <View style={styles.modalBadges}>
                <View style={[styles.badge, { backgroundColor: `${getStatusColor(selectedIssue?.status || '')}20` }]}>
                  <Text style={[styles.badgeText, { color: getStatusColor(selectedIssue?.status || '') }]}>
                    {selectedIssue?.status === 'open' ? t.designIssues.open : selectedIssue?.status === 'in_progress' ? t.designIssues.inProgress : selectedIssue?.status === 'closed' ? t.designIssues.closed : t.designIssues.rejected}
                  </Text>
                </View>
                <View style={[styles.badge, { backgroundColor: `${getSeverityColor(selectedIssue?.severity || '')}20` }]}>
                  <Text style={[styles.badgeText, { color: getSeverityColor(selectedIssue?.severity || '') }]}>
                    {selectedIssue?.severity === 'low' ? t.designIssues.low : selectedIssue?.severity === 'medium' ? t.designIssues.medium : t.designIssues.high}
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
              <Text style={styles.detailLabel}>{t.designIssues.rfiNumber}</Text>
              <Text style={styles.detailValue}>{selectedIssue?.rfiNumber || 'N/A'}</Text>
            </Card>

            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>{t.common.description}</Text>
              <Text style={styles.detailValue}>{selectedIssue?.description || 'No description provided'}</Text>
            </Card>

            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>{t.designIssues.discipline}</Text>
              <Text style={styles.detailValue}>{selectedIssue?.discipline}</Text>
            </Card>

            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>{t.common.location}</Text>
              <Text style={styles.detailValue}>{selectedIssue?.location}</Text>
            </Card>

            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>{t.todos.assignedTo}</Text>
              <Text style={styles.detailValue}>{selectedIssue?.assignedTo}</Text>
            </Card>

            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>{t.common.dueDate}</Text>
              <Text style={styles.detailValue}>{formatDateForDisplay(selectedIssue?.dueDate || '')}</Text>
            </Card>

            {selectedIssue?.photos && selectedIssue.photos.length > 0 && (
              <Card style={styles.detailSection}>
                <Text style={styles.detailLabel}>{t.common.attachments}</Text>
                <View style={styles.photoGrid}>
                  {selectedIssue.photos.map((photo, index) => (
                    <Image key={index} source={{ uri: photo }} style={styles.photoThumb} />
                  ))}
                </View>
              </Card>
            )}

            <Text style={styles.sectionTitle}>{t.designIssues.activityLog}</Text>
            {selectedIssue?.responses && selectedIssue.responses.length > 0 ? (
              selectedIssue.responses.map((response) => (
                <Card key={response.id} style={styles.responseCard}>
                  <Text style={styles.responseUser}>{response.user}</Text>
                  <Text style={styles.responseMessage}>{response.message}</Text>
                  <Text style={styles.responseTime}>{response.timestamp}</Text>
                </Card>
              ))
            ) : (
              <Card style={styles.responseCard}>
                <Text style={styles.noResponses}>{t.designIssues.noActivityYet}</Text>
              </Card>
            )}
          </ScrollView>

          {canChangeStatus && (
            <View style={styles.statusSection}>
              <Text style={styles.statusSectionTitle}>{t.designIssues.changeStatus}</Text>
              <View style={styles.statusButtons}>
                <Pressable
                  style={[
                    styles.statusButton,
                    selectedIssue?.status === 'open' && styles.statusButtonActive,
                    { borderColor: Colors.danger },
                  ]}
                  onPress={() => handleStatusChange('open')}
                >
                  <Text
                    style={[
                      styles.statusButtonText,
                      selectedIssue?.status === 'open' && { color: Colors.danger },
                    ]}
                  >
                    {t.designIssues.open}
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.statusButton,
                    selectedIssue?.status === 'closed' && styles.statusButtonActive,
                    { borderColor: Colors.success },
                  ]}
                  onPress={() => handleStatusChange('closed')}
                >
                  <Text
                    style={[
                      styles.statusButtonText,
                      selectedIssue?.status === 'closed' && { color: Colors.success },
                    ]}
                  >
                    {t.designIssues.closed}
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.statusButton,
                    selectedIssue?.status === 'rejected' && styles.statusButtonActive,
                    { borderColor: '#FF6B00' },
                  ]}
                  onPress={() => handleStatusChange('rejected')}
                >
                  <Text
                    style={[
                      styles.statusButtonText,
                      selectedIssue?.status === 'rejected' && { color: '#FF6B00' },
                    ]}
                  >
                    {t.designIssues.rejected}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}

          <View style={styles.modalFooter}>
            <Button
              title={t.common.close}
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
            <Text style={styles.modalTitle}>{t.designIssues.addDesignIssueRFI}</Text>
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
                  placeholder={t.designIssues.briefDescription}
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
              <Text style={styles.formLabel}>{t.designIssues.severity}</Text>
              <Pressable
                style={styles.pickerButton}
                onPress={() => setShowSeverityPicker(true)}
              >
                <Text style={[styles.pickerButtonText, !formData.severity && styles.placeholderText]}>
                  {formData.severity ? (formData.severity === 'low' ? t.designIssues.low : formData.severity === 'medium' ? t.designIssues.medium : t.designIssues.high) : t.designIssues.selectSeverity}
                </Text>
                <ChevronDown size={20} color={Colors.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>{t.designIssues.selectTrade}</Text>
              <Pressable
                style={styles.pickerButton}
                onPress={() => setShowDisciplinePicker(true)}
              >
                <Text style={[styles.pickerButtonText, !formData.discipline && styles.placeholderText]}>
                  {formData.discipline || t.designIssues.selectDiscipline}
                </Text>
                <ChevronDown size={20} color={Colors.textSecondary} />
              </Pressable>
            </View>

            <Text style={styles.sectionSubtitle}>{t.designIssues.selectBuilding}</Text>
            <View style={styles.locationRow}>
              <View style={styles.locationColumn}>
                <Pressable
                  style={styles.pickerButton}
                  onPress={() => setShowBuildingPicker(true)}
                >
                  <Text style={[styles.pickerButtonText, !formData.buildingId && styles.placeholderText]}>
                    {selectedBuilding?.name || t.common.select}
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
                    {selectedFloor?.name || t.designIssues.selectFloor}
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
                    {selectedRoom?.name || t.designIssues.selectRoom}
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
                  placeholder={t.designIssues.detailedDescription}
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
                  <Text style={styles.attachmentButtonText}>{t.designIssues.selectFiles}</Text>
                </Pressable>
                <Pressable style={styles.attachmentButton} onPress={handleTakePhoto}>
                  <Text style={styles.attachmentButtonText}>{t.designIssues.useCamera}</Text>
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
              <Text style={styles.formLabel}>{t.todos.assignedTo}</Text>
              <Pressable
                style={styles.pickerButton}
                onPress={() => setShowContractorPicker(true)}
              >
                <Text style={[styles.pickerButtonText, !formData.assignedTo && styles.placeholderText]}>
                  {selectedContractor?.name || t.designIssues.assignTo}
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
                title={t.designIssues.saveIssue}
                onPress={handleSaveIssue}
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
            <Text style={styles.scannerTitle}>{t.designIssues.scanQRCode}</Text>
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
              {t.designIssues.positionQRCode}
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
            <Text style={styles.pickerTitle}>{t.designIssues.selectSeverity}</Text>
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
                    {severity === 'low' ? t.designIssues.low : severity === 'medium' ? t.designIssues.medium : t.designIssues.high}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      {/* Discipline Picker Modal */}
      <Modal
        visible={showDisciplinePicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDisciplinePicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowDisciplinePicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.designIssues.selectDiscipline}</Text>
            <ScrollView style={styles.pickerScroll}>
              {disciplines.map(discipline => (
                <Pressable
                  key={discipline}
                  style={styles.pickerItem}
                  onPress={() => {
                    setFormData(prev => ({ ...prev, discipline }));
                    setShowDisciplinePicker(false);
                  }}
                >
                  <Text style={styles.pickerItemText}>{discipline}</Text>
                </Pressable>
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
            <Text style={styles.pickerTitle}>{t.designIssues.selectBuilding}</Text>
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
            <Text style={styles.pickerTitle}>{t.designIssues.selectFloor}</Text>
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
            <Text style={styles.pickerTitle}>{t.designIssues.selectRoom}</Text>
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
              {designManagementCompanies.map(contractor => (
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
  issuesList: {
    gap: Spacing.lg,
  },
  issueCard: {
    gap: Spacing.md,
  },
  issueHeader: {
    gap: Spacing.sm,
  },
  issueTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  issueTitle: {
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
  issueInfo: {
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
});

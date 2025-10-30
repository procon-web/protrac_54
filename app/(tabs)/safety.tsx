import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Platform } from 'react-native';
import { useState, useRef } from 'react';
import { Shield, X, Mic, QrCode, ChevronDown, Plus } from 'lucide-react-native';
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

type SafetyReport = {
  id: string;
  reportNumber?: string;
  title: string;
  description?: string;
  location: string;
  buildingId?: string;
  floorId?: string;
  roomId?: string;
  status: 'open' | 'closed' | 'rejected';
  severity: 'minor' | 'major' | 'critical';
  assignedTo: string;
  assignedToId?: string;
  dueDate: string;
  createdAt?: string;
  photos?: string[];
  actionResponse?: string;
  trade?: string;
};

export default function SafetyScreen() {
  const { buildings } = useApp();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [selectedReport, setSelectedReport] = useState<SafetyReport | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    severity: 'major' as 'minor' | 'major' | 'critical',
    buildingId: '',
    floorId: '',
    roomId: '',
    assignedTo: '',
    dueDate: new Date().toISOString().split('T')[0],
    actionResponse: '',
    photos: [] as string[],
  });

  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showCompanyPicker, setShowCompanyPicker] = useState(false);
  const [showBuildingPicker, setShowBuildingPicker] = useState(false);
  const [showFloorPicker, setShowFloorPicker] = useState(false);
  const [showRoomPicker, setShowRoomPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();

  const mockReports: SafetyReport[] = [
    {
      id: '1',
      reportNumber: 'SAF-2025-001',
      title: 'Missing Safety Guardrails',
      description: 'Temporary guardrails not installed on 4th floor perimeter',
      location: 'Building A / 4th Floor',
      status: 'open',
      severity: 'critical',
      assignedTo: 'ABC Construction',
      dueDate: '2025-10-17',
      createdAt: '2025-10-14',
      trade: 'General',
      photos: [],
    },
    {
      id: '2',
      reportNumber: 'SAF-2025-002',
      title: 'PPE Compliance Check',
      description: 'Workers observed without proper hard hats',
      location: 'Building B / Ground Floor',
      status: 'closed',
      severity: 'major',
      assignedTo: 'XYZ Electrical',
      dueDate: '2025-10-19',
      createdAt: '2025-10-13',
      trade: 'Electrical',
      actionResponse: 'Safety briefing conducted, PPE distributed',
      photos: [],
    },
    {
      id: '3',
      reportNumber: 'SAF-2025-003',
      title: 'Fire Extinguisher Inspection',
      description: 'Monthly inspection completed',
      location: 'Building A / All Floors',
      status: 'closed',
      severity: 'minor',
      assignedTo: 'ABC Construction',
      dueDate: '2025-10-14',
      createdAt: '2025-10-12',
      trade: 'General',
      photos: [],
    },
  ];

  const [reports] = useState(mockReports);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return Colors.danger;
      case 'closed':
        return Colors.success;
      case 'rejected':
        return '#FF6B00';
      default:
        return Colors.textSecondary;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return Colors.danger;
      case 'major':
        return Colors.warning;
      case 'minor':
        return Colors.info;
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

  const handleReportPress = (report: SafetyReport) => {
    setSelectedReport(report);
  };

  const handleCloseDetail = () => {
    setSelectedReport(null);
  };

  const handleCreateReport = () => {
    setShowCreateModal(true);
  };

  const handleCloseCreate = () => {
    setShowCreateModal(false);
    setFormData({
      title: '',
      description: '',
      severity: 'major',
      buildingId: '',
      floorId: '',
      roomId: '',
      assignedTo: '',
      dueDate: new Date().toISOString().split('T')[0],
      actionResponse: '',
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

  const generateReportNumber = () => {
    const year = new Date().getFullYear();
    const existingNumbers = reports
      .filter(r => r.reportNumber?.startsWith(`SAF-${year}`))
      .map(r => parseInt(r.reportNumber?.split('-')[2] || '0'))
      .sort((a, b) => b - a);
    const nextNumber = (existingNumbers[0] || 0) + 1;
    return `SAF-${year}-${String(nextNumber).padStart(3, '0')}`;
  };

  const handleSaveReport = () => {
    console.log('Saving safety report with data:', formData);
    
    if (!formData.title || !formData.assignedTo || !formData.dueDate) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }
    
    const reportNumber = generateReportNumber();
    console.log('Safety report saved successfully with number:', reportNumber);
    Alert.alert('Success', `Safety report created successfully with ${reportNumber}`);
    handleCloseCreate();
  };

  const handleStartRecording = async () => {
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
      setIsRecording(true);
      console.log('Recording started');
    } catch (err) {
      console.error('Failed to start recording', err);
      Alert.alert('Error', 'Failed to start recording. Please try again.');
    }
  };

  const handleStopRecording = async () => {
    try {
      console.log('Stopping recording...');
      const recording = recordingRef.current;
      
      if (!recording) {
        console.log('No recording in progress');
        return;
      }

      setIsRecording(false);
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

      if (!uri) {
        Alert.alert('Error', 'Failed to get recording URI');
        return;
      }

      console.log('Transcribing audio...');
      const formData = new FormData();
      
      if (Platform.OS === 'web') {
        const response = await fetch(uri);
        const blob = await response.blob();
        formData.append('audio', blob, 'recording.webm');
      } else {
        const uriParts = uri.split('.');
        const fileType = uriParts[uriParts.length - 1];
        
        const audioFile = {
          uri,
          name: `recording.${fileType}`,
          type: `audio/${fileType}`,
        } as any;
        
        formData.append('audio', audioFile);
      }

      const sttResponse = await fetch('https://toolkit.rork.com/stt/transcribe/', {
        method: 'POST',
        body: formData,
      });

      if (!sttResponse.ok) {
        throw new Error('Transcription failed');
      }

      const sttData = await sttResponse.json();
      console.log('Transcription result:', sttData);
      
      setFormData(prev => ({
        ...prev,
        description: prev.description 
          ? `${prev.description} ${sttData.text}`
          : sttData.text,
      }));

      Alert.alert('Success', 'Audio transcribed successfully');
    } catch (err) {
      console.error('Failed to stop recording or transcribe', err);
      Alert.alert('Error', 'Failed to transcribe audio. Please try again.');
      setIsRecording(false);
      recordingRef.current = null;
    }
  };

  const handleQRScan = (data: string) => {
    try {
      console.log('QR Code scanned:', data);
      const qrData = JSON.parse(data);
      
      if (qrData.buildingId) {
        setFormData(prev => ({
          ...prev,
          buildingId: qrData.buildingId,
          floorId: qrData.floorId || '',
          roomId: qrData.roomId || '',
        }));
      }
      
      setShowQRScanner(false);
      Alert.alert('Success', 'Location scanned successfully');
    } catch (err) {
      console.error('Failed to parse QR code', err);
      Alert.alert('Error', 'Invalid QR code format');
    }
  };

  const handleStatusUpdate = (newStatus: 'open' | 'closed' | 'rejected') => {
    if (!selectedReport) return;

    if (newStatus === 'rejected') {
      setSelectedReport({
        ...selectedReport,
        status: 'open',
      });
      Alert.alert('Status Updated', 'Report has been rejected and returned to open status');
    } else {
      setSelectedReport({
        ...selectedReport,
        status: newStatus,
      });
      Alert.alert('Status Updated', `Report marked as ${newStatus}`);
    }
  };

  const selectedBuilding = buildings.find(b => b.id === formData.buildingId);
  const selectedFloor = selectedBuilding?.floors.find(f => f.id === formData.floorId);
  const selectedRoom = selectedFloor?.rooms.find(r => r.id === formData.roomId);

  const isAdmin = user?.role === 'superuser' || user?.role === 'admin';

  return (
    <View style={styles.container}>
      <Header title={t.safety.safetyReports} />
      
      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>{t.safety.safetyIncidentsObservations}</Text>
          <Button
            title={t.safety.logNewSafetyIssue}
            onPress={handleCreateReport}
            icon={<Plus size={20} color={Colors.surface} />}
            style={{ marginBottom: Spacing.md }}
          />
        </View>

        <View style={styles.reportsList}>
          {reports.map((report) => (
            <Card
              key={report.id}
              style={styles.reportCard}
              onPress={() => handleReportPress(report)}
              testID={`safety-report-${report.id}`}
            >
              <View style={styles.reportHeader}>
                <View style={styles.reportTitleRow}>
                  <Shield size={20} color={getSeverityColor(report.severity)} />
                  <View style={styles.reportTitleContainer}>
                    <Text style={styles.reportNumber}>{report.reportNumber}</Text>
                    <Text style={styles.reportTitle}>{report.title}</Text>
                  </View>
                </View>
                <View style={styles.badges}>
                  <View style={[styles.badge, { backgroundColor: `${getStatusColor(report.status)}20` }]}>
                    <Text style={[styles.badgeText, { color: getStatusColor(report.status) }]}>
                      {report.status === 'open' ? t.common.open : report.status === 'closed' ? t.common.closed : t.common.rejected}
                    </Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: `${getSeverityColor(report.severity)}20` }]}>
                    <Text style={[styles.badgeText, { color: getSeverityColor(report.severity) }]}>
                      {report.severity === 'minor' ? t.safety.minor : report.severity === 'major' ? t.safety.major : t.safety.critical}
                    </Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.reportInfo}>
                <Text style={styles.infoLabel}>{t.common.location}:</Text>
                <Text style={styles.infoValue}>{report.location}</Text>
              </View>
              
              <View style={styles.reportInfo}>
                <Text style={styles.infoLabel}>{t.safety.assignedTo}:</Text>
                <Text style={styles.infoValue}>{report.assignedTo}</Text>
              </View>
              
              <View style={styles.reportInfo}>
                <Text style={styles.infoLabel}>{t.common.dueDate}:</Text>
                <Text style={styles.infoValue}>{formatDateForDisplay(report.dueDate)}</Text>
              </View>
            </Card>
          ))}
        </View>
      </ScrollView>

      <Modal
        visible={!!selectedReport}
        animationType="slide"
        onRequestClose={handleCloseDetail}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View style={styles.modalHeaderContent}>
              <Text style={styles.modalSubtitle}>{selectedReport?.reportNumber}</Text>
              <Text style={styles.modalTitle}>{selectedReport?.title}</Text>
              <View style={styles.modalBadges}>
                <View style={[styles.badge, { backgroundColor: `${getStatusColor(selectedReport?.status || '')}20` }]}>
                  <Text style={[styles.badgeText, { color: getStatusColor(selectedReport?.status || '') }]}>
                    {selectedReport?.status === 'open' ? t.common.open : selectedReport?.status === 'closed' ? t.common.closed : t.common.rejected}
                  </Text>
                </View>
                <View style={[styles.badge, { backgroundColor: `${getSeverityColor(selectedReport?.severity || '')}20` }]}>
                  <Text style={[styles.badgeText, { color: getSeverityColor(selectedReport?.severity || '') }]}>
                    {selectedReport?.severity === 'minor' ? t.safety.minor : selectedReport?.severity === 'major' ? t.safety.major : t.safety.critical}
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
              <Text style={styles.detailLabel}>{t.common.description}</Text>
              <Text style={styles.detailValue}>{selectedReport?.description || t.common.noResults}</Text>
            </Card>

            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>{t.common.location}</Text>
              <Text style={styles.detailValue}>{selectedReport?.location}</Text>
            </Card>

            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>{t.safety.assignedTo}</Text>
              <Text style={styles.detailValue}>{selectedReport?.assignedTo}</Text>
            </Card>

            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>{t.common.dueDate}</Text>
              <Text style={styles.detailValue}>{formatDateForDisplay(selectedReport?.dueDate || '')}</Text>
            </Card>

            {selectedReport?.actionResponse && (
              <Card style={styles.detailSection}>
                <Text style={styles.detailLabel}>{t.safety.actionResponse}</Text>
                <Text style={styles.detailValue}>{selectedReport.actionResponse}</Text>
              </Card>
            )}

            {selectedReport?.photos && selectedReport.photos.length > 0 && (
              <Card style={styles.detailSection}>
                <Text style={styles.detailLabel}>{t.common.attachments}</Text>
                <View style={styles.photoGrid}>
                  {selectedReport.photos.map((photo, index) => (
                    <Image key={index} source={{ uri: photo }} style={styles.photoThumb} />
                  ))}
                </View>
              </Card>
            )}

            {isAdmin && (
              <Card style={styles.detailSection}>
                <Text style={styles.detailLabel}>{t.safety.updateStatus}</Text>
                <View style={styles.statusButtons}>
                  <Pressable
                    style={[
                      styles.statusButton,
                      selectedReport?.status === 'open' && styles.statusButtonActive,
                      { borderColor: Colors.danger },
                    ]}
                    onPress={() => handleStatusUpdate('open')}
                  >
                    <Text
                      style={[
                        styles.statusButtonText,
                        selectedReport?.status === 'open' && { color: Colors.danger },
                      ]}
                    >
                      {t.common.open}
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.statusButton,
                      selectedReport?.status === 'closed' && styles.statusButtonActive,
                      { borderColor: Colors.success },
                    ]}
                    onPress={() => handleStatusUpdate('closed')}
                  >
                    <Text
                      style={[
                        styles.statusButtonText,
                        selectedReport?.status === 'closed' && { color: Colors.success },
                      ]}
                    >
                      {t.common.closed}
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.statusButton,
                      selectedReport?.status === 'rejected' && styles.statusButtonActive,
                      { borderColor: '#FF6B00' },
                    ]}
                    onPress={() => handleStatusUpdate('rejected')}
                  >
                    <Text
                      style={[
                        styles.statusButtonText,
                        selectedReport?.status === 'rejected' && { color: '#FF6B00' },
                      ]}
                    >
                      {t.common.rejected}
                    </Text>
                  </Pressable>
                </View>
              </Card>
            )}
          </ScrollView>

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

      <Modal
        visible={showCreateModal}
        animationType="slide"
        onRequestClose={handleCloseCreate}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t.safety.logNewSafetyIssue}</Text>
            <Pressable onPress={handleCloseCreate} testID="close-create">
              <X size={24} color={Colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.locationRow}>
              <View style={styles.locationField}>
                <Text style={styles.formLabel}>{t.project.selectBuilding}</Text>
                <Pressable
                  style={styles.pickerButton}
                  onPress={() => setShowBuildingPicker(true)}
                >
                  <Text style={[styles.pickerButtonText, !formData.buildingId && styles.placeholderText]}>
                    {selectedBuilding?.name || t.common.select + '...'}
                  </Text>
                  <ChevronDown size={20} color={Colors.textSecondary} />
                </Pressable>
              </View>

              <View style={styles.locationField}>
                <Text style={styles.formLabel}>{t.project.selectFloor}</Text>
                <Pressable
                  style={styles.pickerButton}
                  onPress={() => setShowFloorPicker(true)}
                  disabled={!formData.buildingId}
                >
                  <Text style={[styles.pickerButtonText, !formData.floorId && styles.placeholderText]}>
                    {selectedFloor?.name || t.common.select + '...'}
                  </Text>
                  <ChevronDown size={20} color={Colors.textSecondary} />
                </Pressable>
              </View>

              <View style={styles.locationField}>
                <Text style={styles.formLabel}>{t.project.selectRoom}</Text>
                <Pressable
                  style={styles.pickerButton}
                  onPress={() => setShowRoomPicker(true)}
                  disabled={!formData.floorId}
                >
                  <Text style={[styles.pickerButtonText, !formData.roomId && styles.placeholderText]}>
                    {selectedRoom?.name || t.common.select + '...'}
                  </Text>
                  <ChevronDown size={20} color={Colors.textSecondary} />
                </Pressable>
              </View>

              <Pressable
                style={styles.qrButton}
                onPress={() => setShowQRScanner(true)}
              >
                <QrCode size={24} color={Colors.surface} />
              </Pressable>
            </View>

            <Card style={styles.formSection}>
              <Text style={styles.formLabel}>{t.common.description}</Text>
              <View style={styles.textInputWithMic}>
                <TextInput
                  style={[styles.formInput, styles.textArea]}
                  placeholder={t.common.description + '...'}
                  placeholderTextColor={Colors.textSecondary}
                  multiline
                  numberOfLines={4}
                  value={formData.description}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
                />
                <Pressable
                  style={[styles.micButton, isRecording && styles.micButtonActive]}
                  onPress={isRecording ? handleStopRecording : handleStartRecording}
                >
                  <Mic size={20} color={isRecording ? Colors.danger : Colors.primary} />
                </Pressable>
              </View>
            </Card>

            <Card style={styles.formSection}>
              <Text style={styles.formLabel}>{t.common.attachments} (up to 8)</Text>
              <View style={styles.attachmentButtons}>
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
            </Card>

            <Card style={styles.formSection}>
              <Text style={styles.formLabel}>{t.defects.assignCompany}</Text>
              <Pressable
                style={styles.pickerButton}
                onPress={() => setShowCompanyPicker(true)}
              >
                <Text style={[styles.pickerButtonText, !formData.assignedTo && styles.placeholderText]}>
                  {MOCK_COMPANIES.find(c => c.id === formData.assignedTo)?.name || t.defects.assignTo}
                </Text>
                <ChevronDown size={20} color={Colors.textSecondary} />
              </Pressable>
            </Card>

            <Card style={styles.formSection}>
              <Text style={styles.formLabel}>{t.common.dueDate}</Text>
              <DatePicker
                value={formData.dueDate}
                onChange={(date) => setFormData(prev => ({ ...prev, dueDate: date }))}
              />
            </Card>

            <Card style={styles.formSection}>
              <Text style={styles.formLabel}>{t.safety.actionResponse}</Text>
              <TextInput
                style={[styles.formInput, styles.textArea]}
                placeholder={t.safety.actionsToComplete}
                placeholderTextColor={Colors.textSecondary}
                multiline
                numberOfLines={3}
                value={formData.actionResponse}
                onChangeText={(text) => setFormData(prev => ({ ...prev, actionResponse: text }))}
              />
            </Card>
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
                title={t.safety.createIssue}
                onPress={handleSaveReport}
                fullWidth
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showQRScanner}
        animationType="slide"
        onRequestClose={() => setShowQRScanner(false)}
      >
        <View style={styles.scannerContainer}>
          <View style={styles.scannerHeader}>
            <Text style={styles.scannerTitle}>{t.picker.scanQRCode}</Text>
            <Pressable onPress={() => setShowQRScanner(false)}>
              <X size={24} color={Colors.textPrimary} />
            </Pressable>
          </View>
          {Platform.OS === 'web' ? (
            <View style={styles.scannerPlaceholder}>
              <QrCode size={64} color={Colors.textSecondary} />
              <Text style={styles.scannerPlaceholderText}>
                {t.picker.scanQRCode} not available on web
              </Text>
            </View>
          ) : (
            <>
              {cameraPermission?.granted ? (
                <CameraView
                  style={styles.scanner}
                  facing="back"
                  onBarcodeScanned={({ data }) => handleQRScan(data)}
                />
              ) : (
                <View style={styles.scannerPlaceholder}>
                  <Text style={styles.scannerPlaceholderText}>
                    Camera permission required
                  </Text>
                  <Button
                    title={t.common.confirm}
                    onPress={requestCameraPermission}
                  />
                </View>
              )}
            </>
          )}
        </View>
      </Modal>



      <Modal
        visible={showBuildingPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowBuildingPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowBuildingPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.project.selectBuilding}</Text>
            {buildings.map(building => (
              <Pressable
                key={building.id}
                style={styles.pickerItem}
                onPress={() => {
                  setFormData(prev => ({ ...prev, buildingId: building.id, floorId: '', roomId: '' }));
                  setShowBuildingPicker(false);
                }}
              >
                <Text style={styles.pickerItemText}>{building.name}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={showFloorPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFloorPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowFloorPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.project.selectFloor}</Text>
            {selectedBuilding?.floors.map(floor => (
              <Pressable
                key={floor.id}
                style={styles.pickerItem}
                onPress={() => {
                  setFormData(prev => ({ ...prev, floorId: floor.id, roomId: '' }));
                  setShowFloorPicker(false);
                }}
              >
                <Text style={styles.pickerItemText}>{floor.name}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={showRoomPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRoomPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowRoomPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.project.selectRoom}</Text>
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
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={showCompanyPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCompanyPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowCompanyPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.resources.selectCompany}</Text>
            {MOCK_COMPANIES.filter(c => c.type === 'contractor').map(company => (
              <Pressable
                key={company.id}
                style={styles.pickerItem}
                onPress={() => {
                  setFormData(prev => ({ ...prev, assignedTo: company.id }));
                  setShowCompanyPicker(false);
                }}
              >
                <Text style={styles.pickerItemText}>{company.name}</Text>
              </Pressable>
            ))}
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
  header: {
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  reportsList: {
    gap: Spacing.lg,
  },
  reportCard: {
    gap: Spacing.md,
  },
  reportHeader: {
    gap: Spacing.sm,
  },
  reportTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  reportTitleContainer: {
    flex: 1,
  },
  reportNumber: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  reportTitle: {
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
  reportInfo: {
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
  modalSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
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
  statusButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  statusButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderWidth: 2,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  statusButtonActive: {
    backgroundColor: Colors.muted,
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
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
    textAlignVertical: 'top',
  },
  textInputWithMic: {
    position: 'relative',
  },
  micButton: {
    position: 'absolute',
    right: Spacing.sm,
    bottom: Spacing.sm,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micButtonActive: {
    backgroundColor: `${Colors.danger}20`,
    borderColor: Colors.danger,
  },
  locationRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  locationField: {
    flex: 1,
  },
  qrButton: {
    width: 48,
    height: 48,
    backgroundColor: Colors.primary,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
  },
  pickerButton: {
    height: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
  },
  pickerButtonText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  placeholderText: {
    color: Colors.textSecondary,
  },
  attachmentButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  attachmentButton: {
    flex: 1,
    height: 48,
    backgroundColor: Colors.muted,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  attachmentButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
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
  pickerItem: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  pickerItemText: {
    fontSize: 16,
    color: Colors.textPrimary,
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
  scanner: {
    flex: 1,
  },
  scannerPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  scannerPlaceholderText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});

import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Platform } from 'react-native';
import { useState, useRef, useEffect } from 'react';
import { FileText, Filter, X, Mic, QrCode, Camera, Upload, CloudRain } from 'lucide-react-native';
import { CameraView } from 'expo-camera';
import { Audio } from 'expo-av';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Header from '@/components/Header';
import DatePicker from '@/components/DatePicker';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import { useApp } from '@/contexts/AppContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { DailyReport, WeatherData, WeatherDelay, ConcreteTemperatureLog } from '@/types';
import { MOCK_COMPANIES } from '@/utils/mockData';
import { weatherService } from '@/services/weatherService';
import WeatherCard from '@/components/WeatherCard';
import WeatherDelayModal from '@/components/WeatherDelayModal';
import ConcreteTemperatureModal from '@/components/ConcreteTemperatureModal';

type ReportRow = {
  id: string;
  contractorId: string;
  contractorName: string;
  buildingId: string;
  buildingName: string;
  floorId: string;
  floorName: string;
  roomId: string;
  roomName: string;
  manpower: { companyId: string; companyName: string; count: string }[];
  workDescription: string;
  progressStatus: string;
  notes: string;
  photos: string[];
  documents: string[];
};

type WeatherOption = 'Fine' | 'Fine/Showers' | 'Fine/Windy' | 'Raining' | 'Storms' | 'Other';

const WEATHER_OPTIONS: WeatherOption[] = [
  'Fine',
  'Fine/Showers',
  'Fine/Windy',
  'Raining',
  'Storms',
  'Other',
];

export default function DailyReportsScreen() {
  const { buildings } = useApp();
  const { t } = useLanguage();
  const [showFilters, setShowFilters] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState<DailyReport | null>(null);

  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showContractorPicker, setShowContractorPicker] = useState(false);
  const [currentRowIndex, setCurrentRowIndex] = useState<number | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingRowIndex, setRecordingRowIndex] = useState<number | null>(null);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const [showWeatherPicker, setShowWeatherPicker] = useState(false);
  const [showBuildingPicker, setShowBuildingPicker] = useState(false);
  const [showFloorPicker, setShowFloorPicker] = useState(false);
  const [showRoomPicker, setShowRoomPicker] = useState(false);
  const [showRowManpowerModal, setShowRowManpowerModal] = useState(false);
  const [rowManpowerRowIndex, setRowManpowerRowIndex] = useState<number | null>(null);
  const [currentWeather, setCurrentWeather] = useState<WeatherData | null>(null);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [showWeatherDelayModal, setShowWeatherDelayModal] = useState(false);
  const [showConcreteModal, setShowConcreteModal] = useState(false);
  const [weatherDelays, setWeatherDelays] = useState<WeatherDelay[]>([]);
  const [concreteLogs, setConcreteLogs] = useState<ConcreteTemperatureLog[]>([]);

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    buildingId: '',
    floorId: '',
    roomId: '',
    weather: '' as WeatherOption | '',
  });

  const [reportRows, setReportRows] = useState<ReportRow[]>([
    {
      id: '1',
      contractorId: '',
      contractorName: '',
      buildingId: '',
      buildingName: '',
      floorId: '',
      floorName: '',
      roomId: '',
      roomName: '',
      manpower: [],
      workDescription: '',
      progressStatus: '',
      notes: '',
      photos: [],
      documents: [],
    },
  ]);

  const contractors = MOCK_COMPANIES.filter(c => c.type === 'contractor');

  const [manpowerEntries, setManpowerEntries] = useState<{ companyId: string; companyName: string; count: string }[]>([]);
  const [showManpowerModal, setShowManpowerModal] = useState(false);
  const [tempManpowerCompany, setTempManpowerCompany] = useState('');
  const [tempManpowerCount, setTempManpowerCount] = useState('');
  const [globalAttachments, setGlobalAttachments] = useState<string[]>([]);

  useEffect(() => {
    if (showCreateModal) {
      loadWeather();
      loadWeatherDelays();
      loadConcreteLogs();
    }
  }, [showCreateModal, formData.date]);

  const loadWeather = async () => {
    setLoadingWeather(true);
    try {
      const location = await weatherService.getProjectLocation('proj1');
      
      if (!location) {
        console.log('No project location set, using default Singapore coordinates');
        await weatherService.setProjectLocation('proj1', {
          latitude: 1.3521,
          longitude: 103.8198,
        });
        const newLocation = await weatherService.getProjectLocation('proj1');
        if (newLocation) {
          const weather = await weatherService.getCurrentWeather(newLocation);
          setCurrentWeather(weather);
        }
      } else {
        const weather = await weatherService.getCurrentWeather(location);
        setCurrentWeather(weather);
      }
    } catch (error) {
      console.error('Error loading weather:', error);
    } finally {
      setLoadingWeather(false);
    }
  };

  const loadWeatherDelays = async () => {
    try {
      const delays = await weatherService.getWeatherDelays('proj1', formData.date, formData.date);
      setWeatherDelays(delays);
    } catch (error) {
      console.error('Error loading weather delays:', error);
    }
  };

  const loadConcreteLogs = async () => {
    try {
      const logs = await weatherService.getConcreteTemperatureLogs('proj1', formData.date, formData.date);
      setConcreteLogs(logs);
    } catch (error) {
      console.error('Error loading concrete logs:', error);
    }
  };

  const handleRefreshWeather = () => {
    loadWeather();
  };

  const handleLogWeatherDelay = () => {
    if (!currentWeather) {
      Alert.alert('Error', 'Weather data not available');
      return;
    }
    setShowWeatherDelayModal(true);
  };

  const handleSaveWeatherDelay = async (delay: Omit<WeatherDelay, 'id' | 'createdAt'>) => {
    try {
      const newDelay: WeatherDelay = {
        ...delay,
        id: `delay_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      await weatherService.saveWeatherDelay(newDelay);
      setWeatherDelays([...weatherDelays, newDelay]);
      Alert.alert('Success', 'Weather delay logged successfully');
    } catch (error) {
      console.error('Error saving weather delay:', error);
      Alert.alert('Error', 'Failed to save weather delay');
    }
  };

  const handleLogConcreteTemperature = () => {
    if (!formData.buildingId) {
      Alert.alert('Error', 'Please select a building first');
      return;
    }
    setShowConcreteModal(true);
  };

  const handleSaveConcreteLog = async (log: Omit<ConcreteTemperatureLog, 'id' | 'createdAt'>) => {
    try {
      const newLog: ConcreteTemperatureLog = {
        ...log,
        id: `concrete_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      await weatherService.saveConcreteTemperatureLog(newLog);
      setConcreteLogs([...concreteLogs, newLog]);
      Alert.alert('Success', 'Concrete temperature log saved successfully');
    } catch (error) {
      console.error('Error saving concrete log:', error);
      Alert.alert('Error', 'Failed to save concrete temperature log');
    }
  };

  const mockReports: DailyReport[] = [
    {
      id: 'dr1',
      projectId: 'proj1',
      date: '2025-10-14',
      buildingId: 'bld1',
      buildingName: 'Building A',
      weather: 'Sunny, 28°C',
      reportedBy: 'user1',
      reportedByName: 'John Smith',
      reportedByCompany: 'ABC Construction',
      manpower: [
        { companyId: 'comp2', companyName: 'ABC Construction', count: 12 },
        { companyId: 'comp3', companyName: 'XYZ Electrical', count: 5 },
      ],
      photos: [],
      items: [
        {
          id: 'item1',
          description: 'Installed electrical conduits in rooms 101-103',
          progress: 'Completed 80%',
          notes: 'Waiting for inspection',
          photos: [],
        },
      ],
      amendments: [],
      createdAt: '2025-10-14T08:00:00Z',
      createdBy: 'user1',
      syncStatus: 'synced',
    },
  ];

  const [reports] = useState(mockReports);

  const handleViewReport = (report: DailyReport) => {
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
      date: new Date().toISOString().split('T')[0],
      buildingId: '',
      floorId: '',
      roomId: '',
      weather: '',
    });
    setReportRows([
      {
        id: '1',
        contractorId: '',
        contractorName: '',
        buildingId: '',
        buildingName: '',
        floorId: '',
        floorName: '',
        roomId: '',
        roomName: '',
        manpower: [],
        workDescription: '',
        progressStatus: '',
        notes: '',
        photos: [],
        documents: [],
      },
    ]);
  };



  const handleSaveReport = () => {
    console.log('Saving report with data:', { formData, reportRows });
    
    if (!formData.date) {
      Alert.alert('Error', 'Please select a date');
      return;
    }
    
    const hasValidRow = reportRows.some(row => 
      row.contractorId && row.workDescription
    );
    
    if (!hasValidRow) {
      Alert.alert('Error', 'Please add at least one report item with contractor and work description');
      return;
    }
    
    console.log('Report saved successfully');
    Alert.alert('Success', 'Daily report created successfully');
    handleCloseCreate();
  };



  const handleStartRecording = async (rowIndex: number) => {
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
      setRecordingRowIndex(rowIndex);
      console.log('Recording started');
    } catch (err) {
      console.error('Failed to start recording:', err);
      Alert.alert('Error', 'Failed to start recording');
    }
  };

  const handleStopRecording = async () => {
    try {
      if (!recordingRef.current) {
        console.log('No recording to stop');
        return;
      }
      
      const recording = recordingRef.current;
      const currentRowIndex = recordingRowIndex;
      
      console.log('Stopping recording...');
      
      setIsRecording(false);
      setRecordingRowIndex(null);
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
      
      if (uri && currentRowIndex !== null) {
        await transcribeAudio(uri, currentRowIndex);
      }
    } catch (err) {
      console.error('Failed to stop recording:', err);
      Alert.alert('Error', 'Failed to stop recording');
      setIsRecording(false);
      setRecordingRowIndex(null);
      recordingRef.current = null;
    }
  };

  const transcribeAudio = async (uri: string, rowIndex: number) => {
    try {
      console.log('Transcribing audio...');
      const formData = new FormData();
      
      if (Platform.OS === 'web') {
        const response = await fetch(uri);
        const blob = await response.blob();
        formData.append('audio', blob, 'recording.webm');
      } else {
        const uriParts = uri.split('.');
        const fileType = uriParts[uriParts.length - 1];
        formData.append('audio', {
          uri,
          name: `recording.${fileType}`,
          type: `audio/${fileType}`,
        } as any);
      }

      const response = await fetch('https://toolkit.rork.com/stt/transcribe/', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Transcription failed');
      }

      const data = await response.json();
      console.log('Transcription result:', data);
      
      const updatedRows = [...reportRows];
      updatedRows[rowIndex].workDescription = data.text;
      setReportRows(updatedRows);
      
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
          if (currentRowIndex !== null) {
            const updatedRows = [...reportRows];
            updatedRows[currentRowIndex] = {
              ...updatedRows[currentRowIndex],
              buildingId: building.id,
              buildingName: building.name,
              floorId: floor.id,
              floorName: floor.name,
              roomId: room.id,
              roomName: room.name,
            };
            setReportRows(updatedRows);
            Alert.alert('Success', `Location set to ${building.name} - ${floor.name} - ${room.name}`);
          } else {
            setFormData(prev => ({
              ...prev,
              buildingId: building.id,
              floorId: floor.id,
              roomId: room.id,
            }));
            Alert.alert('Success', `Location set to ${building.name} - ${floor.name} - ${room.name}`);
          }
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
    
    setCurrentRowIndex(null);
  };

  const handleAddManpower = () => {
    setShowManpowerModal(true);
    setTempManpowerCompany('');
    setTempManpowerCount('');
  };

  const handleSaveManpower = () => {
    if (!tempManpowerCompany || !tempManpowerCount) {
      Alert.alert('Error', 'Please select a company and enter staff count');
      return;
    }
    const company = contractors.find(c => c.id === tempManpowerCompany);
    if (!company) return;

    setManpowerEntries(prev => [
      ...prev,
      { companyId: company.id, companyName: company.name, count: tempManpowerCount },
    ]);
    setShowManpowerModal(false);
    setTempManpowerCompany('');
    setTempManpowerCount('');
  };

  const handleRemoveManpower = (index: number) => {
    setManpowerEntries(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddRow = () => {
    const newRow: ReportRow = {
      id: `${Date.now()}`,
      contractorId: '',
      contractorName: '',
      buildingId: '',
      buildingName: '',
      floorId: '',
      floorName: '',
      roomId: '',
      roomName: '',
      manpower: [],
      workDescription: '',
      progressStatus: '',
      notes: '',
      photos: [],
      documents: [],
    };
    setReportRows(prev => [...prev, newRow]);
  };

  const handleOpenRowManpower = (rowIndex: number) => {
    setRowManpowerRowIndex(rowIndex);
    setShowRowManpowerModal(true);
    setTempManpowerCompany('');
    setTempManpowerCount('');
  };

  const handleSaveRowManpower = () => {
    if (!tempManpowerCompany || !tempManpowerCount || rowManpowerRowIndex === null) {
      Alert.alert('Error', 'Please select a company and enter staff count');
      return;
    }
    const company = contractors.find(c => c.id === tempManpowerCompany);
    if (!company) return;

    const updatedRows = [...reportRows];
    updatedRows[rowManpowerRowIndex].manpower.push({
      companyId: company.id,
      companyName: company.name,
      count: tempManpowerCount,
    });
    setReportRows(updatedRows);
    setShowRowManpowerModal(false);
    setTempManpowerCompany('');
    setTempManpowerCount('');
  };

  const handleRemoveRowManpower = (rowIndex: number, manpowerIndex: number) => {
    const updatedRows = [...reportRows];
    updatedRows[rowIndex].manpower = updatedRows[rowIndex].manpower.filter((_, i) => i !== manpowerIndex);
    setReportRows(updatedRows);
  };

  const handleSelectFiles = async (isGlobal: boolean = false, rowIndex: number | null = null) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const fileUris = result.assets.map(asset => asset.uri);
      console.log('Selected files:', fileUris);

      if (isGlobal) {
        setGlobalAttachments(prev => [...prev, ...fileUris].slice(0, 10));
      } else if (rowIndex !== null) {
        const updatedRows = [...reportRows];
        updatedRows[rowIndex].documents = [...updatedRows[rowIndex].documents, ...fileUris].slice(0, 10);
        setReportRows(updatedRows);
      }
      Alert.alert('Success', `${fileUris.length} file(s) added`);
    } catch (err) {
      console.error('File selection error:', err);
      Alert.alert('Error', 'Failed to select files');
    }
  };

  const handleUseCamera = async (isGlobal: boolean = false, rowIndex: number | null = null) => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Required', 'Camera permission is required to take photos');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });

      if (result.canceled) return;

      const photoUri = result.assets[0].uri;
      console.log('Photo taken:', photoUri);

      if (isGlobal) {
        setGlobalAttachments(prev => [...prev, photoUri].slice(0, 10));
      } else if (rowIndex !== null) {
        const updatedRows = [...reportRows];
        updatedRows[rowIndex].photos = [...updatedRows[rowIndex].photos, photoUri].slice(0, 10);
        setReportRows(updatedRows);
      }
      Alert.alert('Success', 'Photo added');
    } catch (err) {
      console.error('Camera error:', err);
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  const selectedBuilding = buildings.find(b => b.id === formData.buildingId);
  const selectedFloor = selectedBuilding?.floors.find(f => f.id === formData.floorId);
  const selectedRoom = selectedFloor?.rooms.find(r => r.id === formData.roomId);

  const availableFloors = selectedBuilding?.floors || [];
  const availableRooms = selectedFloor?.rooms || [];

  return (
    <View style={styles.container}>
      <Header title={t.dailyReports.title} />
      
      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <View style={styles.toolbar}>
          <Button
            title={t.dailyReports.createReport}
            onPress={handleCreateReport}
          />
          <Pressable
            style={styles.filterButton}
            onPress={() => setShowFilters(!showFilters)}
          >
            <Filter size={20} color={Colors.primary} />
          </Pressable>
        </View>

        {showFilters && (
          <Card style={styles.filtersCard}>
            <Text style={styles.filtersTitle}>Filters</Text>
            <Text style={styles.filterLabel}>Date Range</Text>
            <View style={styles.dateRange}>
              <TextInput
                style={styles.dateInput}
                placeholder="Start Date"
                placeholderTextColor={Colors.textSecondary}
              />
              <Text style={styles.dateSeparator}>to</Text>
              <TextInput
                style={styles.dateInput}
                placeholder="End Date"
                placeholderTextColor={Colors.textSecondary}
              />
            </View>
            <Button title="Clear Filters" variant="outline" onPress={() => {}} />
          </Card>
        )}

        <View style={styles.reportsList}>
          {reports.map((report) => (
            <Card
              key={report.id}
              style={styles.reportCard}
              onPress={() => handleViewReport(report)}
              testID={`report-${report.id}`}
            >
              <View style={styles.reportHeader}>
                <View style={styles.reportIcon}>
                  <FileText size={24} color={Colors.primary} />
                </View>
                <View style={styles.reportInfo}>
                  <Text style={styles.reportDate}>{report.date}</Text>
                  <Text style={styles.reportBy}>
                    By {report.reportedByName} ({report.reportedByCompany})
                  </Text>
                  <Text style={styles.reportBuilding}>{report.buildingName}</Text>
                </View>
              </View>
              <View style={styles.reportMeta}>
                <Text style={styles.reportItems}>{report.items.length} items</Text>
                <Text style={styles.reportWeather}>{report.weather}</Text>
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
            <View>
              <Text style={styles.modalTitle}>Daily Report</Text>
              <Text style={styles.modalSubtitle}>{selectedReport?.date}</Text>
            </View>
            <Pressable onPress={handleCloseDetail} testID="close-detail">
              <X size={24} color={Colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView style={styles.modalContent}>
            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>Reported By</Text>
              <Text style={styles.detailValue}>
                {selectedReport?.reportedByName} ({selectedReport?.reportedByCompany})
              </Text>
            </Card>

            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>Location</Text>
              <Text style={styles.detailValue}>{selectedReport?.buildingName}</Text>
            </Card>

            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>Weather</Text>
              <Text style={styles.detailValue}>{selectedReport?.weather}</Text>
            </Card>

            <Card style={styles.detailSection}>
              <Text style={styles.detailLabel}>Manpower</Text>
              {selectedReport?.manpower.map((entry, index) => (
                <Text key={index} style={styles.manpowerText}>
                  {entry.companyName}: {entry.count} workers
                </Text>
              ))}
            </Card>

            <Text style={styles.sectionTitle}>Report Items</Text>
            {selectedReport?.items.map((item) => (
              <Card key={item.id} style={styles.itemCard}>
                <Text style={styles.itemDescription}>{item.description}</Text>
                <Text style={styles.itemProgress}>Progress: {item.progress}</Text>
                {item.notes && (
                  <Text style={styles.itemNotes}>Notes: {item.notes}</Text>
                )}
              </Card>
            ))}
          </ScrollView>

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

      <Modal
        visible={showCreateModal}
        animationType="slide"
        onRequestClose={handleCloseCreate}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t.dailyReports.createReport}</Text>
            <Pressable onPress={handleCloseCreate} testID="close-create">
              <X size={24} color={Colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.topSection}>
              <View style={styles.dateSection}>
                <DatePicker
                  label={t.dailyReports.selectDate}
                  value={formData.date}
                  onChange={(date) => setFormData(prev => ({ ...prev, date }))}
                  testID="date-picker"
                />
              </View>

              <View style={styles.locationSection}>
                <View style={styles.locationRow}>
                  <Text style={styles.formLabel}>{t.picker.selectLocation}</Text>
                </View>
                <View style={styles.locationInputs}>
                  <Pressable
                    style={styles.locationField}
                    onPress={() => setShowBuildingPicker(true)}
                  >
                    <Text style={styles.locationLabel}>{t.project.building}</Text>
                    <Text style={styles.locationValue}>{selectedBuilding?.name || t.common.select}</Text>
                  </Pressable>
                  <Pressable
                    style={styles.locationField}
                    onPress={() => {
                      if (!formData.buildingId) {
                        Alert.alert('Error', 'Please select a building first');
                        return;
                      }
                      setShowFloorPicker(true);
                    }}
                  >
                    <Text style={styles.locationLabel}>{t.project.floor}</Text>
                    <Text style={styles.locationValue}>{selectedFloor?.name || t.common.select}</Text>
                  </Pressable>
                  <Pressable
                    style={styles.locationField}
                    onPress={() => {
                      if (!formData.floorId) {
                        Alert.alert('Error', 'Please select a floor first');
                        return;
                      }
                      setShowRoomPicker(true);
                    }}
                  >
                    <Text style={styles.locationLabel}>{t.project.room}</Text>
                    <Text style={styles.locationValue}>{selectedRoom?.name || t.common.select}</Text>
                  </Pressable>
                  <Pressable
                    style={styles.qrButton}
                    onPress={() => {
                      setCurrentRowIndex(null);
                      setShowQRScanner(true);
                    }}
                  >
                    <QrCode size={24} color={Colors.surface} />
                  </Pressable>
                </View>
              </View>
            </View>

            <View style={styles.weatherSection}>
              <Text style={styles.formLabel}>{t.dailyReports.weather}</Text>
              
              <WeatherCard
                weather={currentWeather}
                loading={loadingWeather}
                onRefresh={handleRefreshWeather}
                onLogDelay={handleLogWeatherDelay}
                showDelayButton
              />

              {weatherDelays.length > 0 && (
                <View style={styles.weatherDelaysContainer}>
                  <Text style={styles.weatherDelaysTitle}>Weather Delays Today</Text>
                  {weatherDelays.map((delay) => (
                    <View key={delay.id} style={styles.weatherDelayCard}>
                      <Text style={styles.weatherDelayReason}>
                        {delay.reason.charAt(0).toUpperCase() + delay.reason.slice(1)} - {delay.delayHours}h
                      </Text>
                      <Text style={styles.weatherDelayDescription}>{delay.description}</Text>
                      <Text style={styles.weatherDelayActivities}>
                        Affected: {delay.affectedActivities.join(', ')}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.weatherActions}>
                <Pressable
                  style={styles.weatherActionButton}
                  onPress={handleLogConcreteTemperature}
                >
                  <CloudRain size={16} color={Colors.primary} />
                  <Text style={styles.weatherActionText}>Log Concrete Temp</Text>
                </Pressable>
              </View>

              {concreteLogs.length > 0 && (
                <View style={styles.concreteLogsContainer}>
                  <Text style={styles.concreteLogsTitle}>Concrete Logs Today</Text>
                  {concreteLogs.map((log) => (
                    <View key={log.id} style={styles.concreteLogCard}>
                      <Text style={styles.concreteLogType}>{log.pourType}</Text>
                      <Text style={styles.concreteLogTime}>
                        {log.startTime} {log.endTime ? `- ${log.endTime}` : ''}
                      </Text>
                      <Text style={styles.concreteLogReadings}>
                        {log.temperatures.length} temperature readings
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            <View style={styles.manpowerSection}>
              <Text style={styles.sectionTitle}>{t.dailyReports.manpower}</Text>
              {manpowerEntries.map((entry, index) => (
                <View key={index} style={styles.manpowerEntry}>
                  <View style={styles.manpowerInfo}>
                    <Text style={styles.manpowerCompany}>{entry.companyName}</Text>
                    <Text style={styles.manpowerCount}>{`${entry.count} staff`}</Text>
                  </View>
                  <Pressable onPress={() => handleRemoveManpower(index)} style={styles.removeManpowerButton}>
                    <X size={16} color={Colors.danger} />
                  </Pressable>
                </View>
              ))}
              <Button
                title={t.dailyReports.addManpower}
                onPress={handleAddManpower}
                variant="outline"
              />
            </View>

            <View style={styles.attachmentsSection}>
              <Text style={styles.attachmentsLabel}>{t.common.attachments} ({globalAttachments.length}/10)</Text>
              {globalAttachments.length > 0 && (
                <View style={styles.attachmentsList}>
                  {globalAttachments.map((uri, idx) => (
                    <View key={idx} style={styles.attachmentItem}>
                      <Text style={styles.attachmentName} numberOfLines={1}>File {idx + 1}</Text>
                      <Pressable onPress={() => setGlobalAttachments(prev => prev.filter((_, i) => i !== idx))}>
                        <X size={16} color={Colors.danger} />
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}
              <View style={styles.attachmentButtons}>
                <Pressable style={styles.attachmentButton} onPress={() => handleSelectFiles(true, null)}>
                  <Upload size={16} color={Colors.textPrimary} />
                  <Text style={styles.attachmentButtonText}>{t.dailyReports.selectFiles}</Text>
                </Pressable>
                <Pressable style={styles.attachmentButton} onPress={() => handleUseCamera(true, null)}>
                  <Camera size={16} color={Colors.textPrimary} />
                  <Text style={styles.attachmentButtonText}>{t.dailyReports.useCamera}</Text>
                </Pressable>
              </View>
            </View>

            <Text style={styles.sectionTitle}>{t.dailyReports.reportItems}</Text>

            {reportRows.map((row, index) => (
              <View key={row.id} style={styles.reportItemCard}>
                <View style={styles.rowManpowerSection}>
                  <Text style={styles.itemLabel}>{t.dailyReports.manpowerForRow}</Text>
                  {row.manpower.length > 0 && (
                    <View style={styles.rowManpowerList}>
                      {row.manpower.map((mp, mpIdx) => (
                        <View key={mpIdx} style={styles.manpowerEntry}>
                          <View style={styles.manpowerInfo}>
                            <Text style={styles.manpowerCompany}>{mp.companyName}</Text>
                            <Text style={styles.manpowerCount}>{`${mp.count} staff`}</Text>
                          </View>
                          <Pressable onPress={() => handleRemoveRowManpower(index, mpIdx)} style={styles.removeManpowerButton}>
                            <X size={16} color={Colors.danger} />
                          </Pressable>
                        </View>
                      ))}
                    </View>
                  )}
                  <Button
                    title={t.dailyReports.addManpower}
                    onPress={() => handleOpenRowManpower(index)}
                    variant="outline"
                  />
                </View>

                <View style={styles.itemField}>
                  <Text style={styles.itemLabel}>{t.dailyReports.workDescription}</Text>
                  <View style={styles.textAreaContainer}>
                    <TextInput
                      style={styles.textAreaInput}
                      placeholder={t.dailyReports.workDescription}
                      placeholderTextColor={Colors.textSecondary}
                      multiline
                      numberOfLines={3}
                      value={row.workDescription}
                      onChangeText={(text) => {
                        const updatedRows = [...reportRows];
                        updatedRows[index].workDescription = text;
                        setReportRows(updatedRows);
                      }}
                    />
                    <Pressable
                      style={styles.micButton}
                      onPress={() => {
                        if (isRecording && recordingRowIndex === index) {
                          handleStopRecording();
                        } else if (!isRecording) {
                          handleStartRecording(index);
                        }
                      }}
                    >
                      <Mic 
                        size={20} 
                        color={isRecording && recordingRowIndex === index ? Colors.danger : Colors.textSecondary} 
                      />
                    </Pressable>
                  </View>
                </View>

                <View style={styles.itemField}>
                  <Text style={styles.itemLabel}>{t.dailyReports.progressStatus}</Text>
                  <View style={styles.textAreaContainer}>
                    <TextInput
                      style={styles.textAreaInput}
                      placeholder={t.dailyReports.progressStatus}
                      placeholderTextColor={Colors.textSecondary}
                      multiline
                      numberOfLines={3}
                      value={row.progressStatus}
                      onChangeText={(text) => {
                        const updatedRows = [...reportRows];
                        updatedRows[index].progressStatus = text;
                        setReportRows(updatedRows);
                      }}
                    />
                    <Pressable style={styles.micButton}>
                      <Mic size={20} color={Colors.textSecondary} />
                    </Pressable>
                  </View>
                </View>

                <View style={styles.itemField}>
                  <Text style={styles.itemLabel}>{t.common.notes}</Text>
                  <View style={styles.textAreaContainer}>
                    <TextInput
                      style={styles.textAreaInput}
                      placeholder={t.common.notes}
                      placeholderTextColor={Colors.textSecondary}
                      multiline
                      numberOfLines={3}
                      value={row.notes}
                      onChangeText={(text) => {
                        const updatedRows = [...reportRows];
                        updatedRows[index].notes = text;
                        setReportRows(updatedRows);
                      }}
                    />
                    <Pressable style={styles.micButton}>
                      <Mic size={20} color={Colors.textSecondary} />
                    </Pressable>
                  </View>
                </View>

                <View style={styles.itemAttachments}>
                  <Text style={styles.attachmentsLabel}>{t.common.attachments} ({(row.photos.length + row.documents.length)}/10)</Text>
                  {(row.photos.length > 0 || row.documents.length > 0) && (
                    <View style={styles.attachmentsList}>
                      {[...row.photos, ...row.documents].map((uri, idx) => (
                        <View key={idx} style={styles.attachmentItem}>
                          <Text style={styles.attachmentName} numberOfLines={1}>
                            {uri.includes('image') || uri.includes('.jpg') || uri.includes('.png') ? 'Image' : 'File'} {idx + 1}
                          </Text>
                          <Pressable
                            onPress={() => {
                              const updatedRows = [...reportRows];
                              const photoIndex = row.photos.indexOf(uri);
                              if (photoIndex !== -1) {
                                updatedRows[index].photos = updatedRows[index].photos.filter((_, i) => i !== photoIndex);
                              } else {
                                const docIndex = row.documents.indexOf(uri);
                                if (docIndex !== -1) {
                                  updatedRows[index].documents = updatedRows[index].documents.filter((_, i) => i !== docIndex);
                                }
                              }
                              setReportRows(updatedRows);
                            }}
                          >
                            <X size={16} color={Colors.danger} />
                          </Pressable>
                        </View>
                      ))}
                    </View>
                  )}
                  <View style={styles.attachmentButtons}>
                    <Pressable style={styles.attachmentButton} onPress={() => handleSelectFiles(false, index)}>
                      <Upload size={16} color={Colors.textPrimary} />
                      <Text style={styles.attachmentButtonText}>{t.dailyReports.selectFiles}</Text>
                    </Pressable>
                    <Pressable style={styles.attachmentButton} onPress={() => handleUseCamera(false, index)}>
                      <Camera size={16} color={Colors.textPrimary} />
                      <Text style={styles.attachmentButtonText}>{t.dailyReports.useCamera}</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            ))}

            <Pressable style={styles.addNewButton} onPress={handleAddRow}>
              <Text style={styles.addNewButtonText}>{t.dailyReports.addRow}</Text>
            </Pressable>
          </ScrollView>

          <View style={styles.modalFooter}>
            <Button
              title={t.dailyReports.saveReport}
              onPress={handleSaveReport}
              fullWidth
            />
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
            <Text style={styles.scannerTitle}>{t.dailyReports.scanQRCode}</Text>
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
              {t.picker.positionQRCode}
            </Text>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showContractorPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowContractorPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowContractorPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>Select Contractor</Text>
            {contractors.map(contractor => (
              <Pressable
                key={contractor.id}
                style={styles.pickerItem}
                onPress={() => {
                  if (currentRowIndex !== null) {
                    const updatedRows = [...reportRows];
                    updatedRows[currentRowIndex].contractorId = contractor.id;
                    updatedRows[currentRowIndex].contractorName = contractor.name;
                    setReportRows(updatedRows);
                  }
                  setShowContractorPicker(false);
                  setCurrentRowIndex(null);
                }}
              >
                <Text style={styles.pickerItemText}>{contractor.name}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={showManpowerModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowManpowerModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowManpowerModal(false)}>
          <Pressable style={styles.manpowerModal} onPress={(e) => e.stopPropagation()}>
            <View style={styles.manpowerModalHeader}>
              <Text style={styles.manpowerModalTitle}>{t.dailyReports.addManpower}</Text>
              <Pressable onPress={() => setShowManpowerModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </Pressable>
            </View>
            
            <Text style={styles.formLabel}>{t.dailyReports.selectCompany}</Text>
            <View style={styles.companyList}>
              {contractors.map(contractor => (
                <Pressable
                  key={contractor.id}
                  style={[
                    styles.companyOption,
                    tempManpowerCompany === contractor.id && styles.companyOptionSelected,
                  ]}
                  onPress={() => setTempManpowerCompany(contractor.id)}
                >
                  <Text style={[
                    styles.companyOptionText,
                    tempManpowerCompany === contractor.id && styles.companyOptionTextSelected,
                  ]}>
                    {contractor.name}
                  </Text>
                </Pressable>
              ))}
            </View>

            {tempManpowerCompany && (
              <View>
                <Text style={styles.formLabel}>{t.dailyReports.staffCount}</Text>
                <TextInput
                  style={styles.manpowerInput}
                  placeholder={t.dailyReports.enterStaffCount}
                  placeholderTextColor={Colors.textSecondary}
                  keyboardType="number-pad"
                  value={tempManpowerCount}
                  onChangeText={setTempManpowerCount}
                />
              </View>
            )}

            <View style={styles.manpowerModalButtons}>
              <Pressable
                style={styles.manpowerModalButton}
                onPress={() => {
                  if (tempManpowerCompany && tempManpowerCount) {
                    handleSaveManpower();
                  } else {
                    setShowManpowerModal(false);
                  }
                }}
              >
                <Text style={styles.manpowerModalButtonText}>{t.dailyReports.addAnother}</Text>
              </Pressable>
              <Pressable
                style={[styles.manpowerModalButton, styles.manpowerModalButtonPrimary]}
                onPress={handleSaveManpower}
              >
                <Text style={[styles.manpowerModalButtonText, styles.manpowerModalButtonTextPrimary]}>{t.dailyReports.done}</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={showWeatherPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowWeatherPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowWeatherPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.dailyReports.selectWeather}</Text>
            {WEATHER_OPTIONS.map(option => (
              <Pressable
                key={option}
                style={styles.pickerItem}
                onPress={() => {
                  setFormData(prev => ({ ...prev, weather: option }));
                  setShowWeatherPicker(false);
                }}
              >
                <Text style={styles.pickerItemText}>{option}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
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
            <ScrollView style={styles.pickerScroll}>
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
            </ScrollView>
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
            <ScrollView style={styles.pickerScroll}>
              {availableFloors.map(floor => (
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
            </ScrollView>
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
            <ScrollView style={styles.pickerScroll}>
              {availableRooms.map(room => (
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

      <WeatherDelayModal
        visible={showWeatherDelayModal}
        onClose={() => setShowWeatherDelayModal(false)}
        onSave={handleSaveWeatherDelay}
        weatherData={currentWeather!}
        date={formData.date}
        projectId="proj1"
        buildingId={formData.buildingId}
      />

      <ConcreteTemperatureModal
        visible={showConcreteModal}
        onClose={() => setShowConcreteModal(false)}
        onSave={handleSaveConcreteLog}
        date={formData.date}
        projectId="proj1"
        buildingId={formData.buildingId}
        buildingName={selectedBuilding?.name || ''}
        floorId={formData.floorId}
        floorName={selectedFloor?.name}
        roomId={formData.roomId}
        roomName={selectedRoom?.name}
      />

      <Modal
        visible={showRowManpowerModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRowManpowerModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowRowManpowerModal(false)}>
          <Pressable style={styles.manpowerModal} onPress={(e) => e.stopPropagation()}>
            <View style={styles.manpowerModalHeader}>
              <Text style={styles.manpowerModalTitle}>{t.dailyReports.addManpower}</Text>
              <Pressable onPress={() => setShowRowManpowerModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </Pressable>
            </View>
            
            <Text style={styles.formLabel}>{t.dailyReports.selectCompany}</Text>
            <View style={styles.companyList}>
              {contractors.map(contractor => (
                <Pressable
                  key={contractor.id}
                  style={[
                    styles.companyOption,
                    tempManpowerCompany === contractor.id && styles.companyOptionSelected,
                  ]}
                  onPress={() => setTempManpowerCompany(contractor.id)}
                >
                  <Text style={[
                    styles.companyOptionText,
                    tempManpowerCompany === contractor.id && styles.companyOptionTextSelected,
                  ]}>
                    {contractor.name}
                  </Text>
                </Pressable>
              ))}
            </View>

            {tempManpowerCompany && (
              <View>
                <Text style={styles.formLabel}>{t.dailyReports.staffCount}</Text>
                <TextInput
                  style={styles.manpowerInput}
                  placeholder={t.dailyReports.enterStaffCount}
                  placeholderTextColor={Colors.textSecondary}
                  keyboardType="number-pad"
                  value={tempManpowerCount}
                  onChangeText={setTempManpowerCount}
                />
              </View>
            )}

            <View style={styles.manpowerModalButtons}>
              <Pressable
                style={styles.manpowerModalButton}
                onPress={() => {
                  if (tempManpowerCompany && tempManpowerCount) {
                    handleSaveRowManpower();
                  } else {
                    setShowRowManpowerModal(false);
                  }
                }}
              >
                <Text style={styles.manpowerModalButtonText}>{t.dailyReports.addAnother}</Text>
              </Pressable>
              <Pressable
                style={[styles.manpowerModalButton, styles.manpowerModalButtonPrimary]}
                onPress={handleSaveRowManpower}
              >
                <Text style={[styles.manpowerModalButtonText, styles.manpowerModalButtonTextPrimary]}>{t.dailyReports.done}</Text>
              </Pressable>
            </View>
          </Pressable>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filtersCard: {
    marginBottom: Spacing.lg,
  },
  filtersTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  filterLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  dateRange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  dateInput: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
  },
  dateSeparator: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  reportsList: {
    gap: Spacing.lg,
  },
  reportCard: {
    gap: Spacing.md,
  },
  reportHeader: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  reportIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: `${Colors.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportInfo: {
    flex: 1,
  },
  reportDate: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  reportBy: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  reportBuilding: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  reportMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  reportItems: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  reportWeather: {
    fontSize: 12,
    color: Colors.textSecondary,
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
  modalTitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  modalSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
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
  manpowerText: {
    fontSize: 14,
    color: Colors.textPrimary,
    marginTop: Spacing.xs,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  itemCard: {
    marginBottom: Spacing.md,
  },
  itemDescription: {
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  itemProgress: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600' as const,
    marginBottom: Spacing.xs,
  },
  itemNotes: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontStyle: 'italic' as const,
  },
  topSection: {
    marginBottom: Spacing.lg,
  },
  dateSection: {
    marginBottom: Spacing.lg,
  },
  dateButton: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateButtonText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  locationSection: {
    marginBottom: Spacing.lg,
  },
  locationRow: {
    marginBottom: Spacing.sm,
  },
  locationInputs: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'flex-end',
  },
  locationField: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
  },
  locationLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  locationValue: {
    fontSize: 14,
    color: Colors.textPrimary,
    fontWeight: '500' as const,
  },
  qrButton: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weatherSection: {
    marginBottom: Spacing.lg,
  },
  weatherButton: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    fontSize: 14,
    backgroundColor: Colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weatherButtonText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  weatherInput: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
  },
  rowManpowerSection: {
    marginBottom: Spacing.lg,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  rowManpowerList: {
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  manpowerSection: {
    marginBottom: Spacing.lg,
  },
  attachmentsSection: {
    marginBottom: Spacing.lg,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.outline,
  },
  attachmentsLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  attachmentButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  attachmentButton: {
    flex: 1,
    flexDirection: 'row',
    height: 44,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  attachmentButtonText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  reportItemCard: {
    backgroundColor: Colors.muted,
    borderRadius: radius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  itemField: {
    marginBottom: Spacing.md,
  },
  itemLabel: {
    fontSize: 13,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  textAreaContainer: {
    position: 'relative',
  },
  textAreaInput: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingRight: 48,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
    textAlignVertical: 'top',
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
  },
  itemAttachments: {
    marginBottom: Spacing.md,
  },
  copyButton: {
    height: 44,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  addNewButton: {
    height: 48,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  addNewButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.primary,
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
  formSection: {
    marginBottom: Spacing.lg,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  formInput: {
    height: 44,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.md,
  },
  textArea: {
    height: 80,
    paddingTop: Spacing.md,
    textAlignVertical: 'top',
  },
  rowsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  reportRowCard: {
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
  },
  rowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  mediaSection: {
    marginTop: Spacing.sm,
  },
  mediaButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  mediaButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    height: 40,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
  },
  mediaButtonText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  photoContainer: {
    position: 'relative',
  },
  photoThumb: {
    width: 70,
    height: 70,
    borderRadius: radius.sm,
    backgroundColor: Colors.muted,
  },
  photoRemove: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  documentsList: {
    marginTop: Spacing.sm,
    gap: Spacing.xs,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    backgroundColor: Colors.muted,
    borderRadius: radius.sm,
  },
  documentName: {
    fontSize: 12,
    color: Colors.textPrimary,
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
  pickerButtonText: {
    fontSize: 13,
    color: Colors.textPrimary,
  },
  manpowerEntry: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: radius.sm,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  manpowerInfo: {
    flex: 1,
  },
  manpowerCompany: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  manpowerCount: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  removeManpowerButton: {
    padding: Spacing.xs,
  },
  attachmentsList: {
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  attachmentName: {
    flex: 1,
    fontSize: 12,
    color: Colors.textPrimary,
    marginRight: Spacing.sm,
  },
  manpowerModal: {
    backgroundColor: Colors.surface,
    borderRadius: radius.md,
    padding: Spacing.lg,
    width: '85%',
    maxWidth: 500,
  },
  manpowerModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  manpowerModalTitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  companyList: {
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  companyOption: {
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
  },
  companyOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  companyOptionText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  companyOptionTextSelected: {
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  manpowerInput: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.lg,
  },
  manpowerModalButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  manpowerModalButton: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  manpowerModalButtonPrimary: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  manpowerModalButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  manpowerModalButtonTextPrimary: {
    color: Colors.surface,
  },
  pickerScroll: {
    maxHeight: 400,
  },
  weatherDelaysContainer: {
    marginTop: Spacing.md,
  },
  weatherDelaysTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  weatherDelayCard: {
    backgroundColor: `${Colors.warning}15`,
    borderRadius: radius.sm,
    padding: Spacing.sm,
    marginBottom: Spacing.xs,
    borderLeftWidth: 3,
    borderLeftColor: Colors.warning,
  },
  weatherDelayReason: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  weatherDelayDescription: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  weatherDelayActivities: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontStyle: 'italic' as const,
  },
  weatherActions: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  weatherActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    height: 44,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
  },
  weatherActionText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  concreteLogsContainer: {
    marginTop: Spacing.md,
  },
  concreteLogsTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  concreteLogCard: {
    backgroundColor: Colors.surface,
    borderRadius: radius.sm,
    padding: Spacing.sm,
    marginBottom: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  concreteLogType: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  concreteLogTime: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  concreteLogReadings: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
});

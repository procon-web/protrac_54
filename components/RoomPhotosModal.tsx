import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View, Dimensions } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { X, Camera, Trash2 } from 'lucide-react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import Button from '@/components/Button';

const { width: screenWidth } = Dimensions.get('window');

type RoomPhoto = {
  id: string;
  uri: string;
  timestamp: string;
  location?: string;
};

type WatermarkPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

type WatermarkSettings = {
  clientLogo: { enabled: boolean; position: WatermarkPosition };
  appLogo: { enabled: boolean; position: WatermarkPosition };
  timestamp: { enabled: boolean; position: WatermarkPosition };
  location: { enabled: boolean; position: WatermarkPosition };
  username: { enabled: boolean; position: WatermarkPosition };
};

type Props = {
  visible: boolean;
  onClose: () => void;
  roomId: string;
  roomName: string;
};

export default function RoomPhotosModal({ visible, onClose, roomId, roomName }: Props) {
  const [photos, setPhotos] = useState<RoomPhoto[]>([]);
  const [showCamera, setShowCamera] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [locationPermission, requestLocationPermission] = Location.useForegroundPermissions();
  const [watermarkSettings, setWatermarkSettings] = useState<WatermarkSettings>({
    clientLogo: { enabled: true, position: 'top-left' },
    appLogo: { enabled: true, position: 'top-right' },
    timestamp: { enabled: true, position: 'bottom-left' },
    location: { enabled: true, position: 'bottom-left' },
    username: { enabled: true, position: 'bottom-right' },
  });
  const [cameraRef, setCameraRef] = useState<CameraView | null>(null);

  const loadPhotos = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(`room_photos_${roomId}`);
      if (stored) {
        setPhotos(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading photos:', error);
    }
  }, [roomId]);

  const loadWatermarkSettings = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('watermark_settings');
      if (stored) {
        setWatermarkSettings(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading watermark settings:', error);
    }
  }, []);

  useEffect(() => {
    if (visible) {
      loadPhotos();
      loadWatermarkSettings();
    }
  }, [visible, loadPhotos, loadWatermarkSettings]);



  const savePhotos = async (newPhotos: RoomPhoto[]) => {
    try {
      await AsyncStorage.setItem(`room_photos_${roomId}`, JSON.stringify(newPhotos));
      setPhotos(newPhotos);
    } catch (error) {
      console.error('Error saving photos:', error);
    }
  };

  const handleTakePhoto = async () => {
    if (!cameraPermission?.granted) {
      const { status } = await requestCameraPermission();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Camera permission is required to take photos');
        return;
      }
    }

    if (!locationPermission?.granted) {
      await requestLocationPermission();
    }

    setShowCamera(true);
  };

  const capturePhoto = async () => {
    if (!cameraRef) return;

    try {
      const photo = await cameraRef.takePictureAsync({
        quality: 0.8,
      });

      if (!photo) return;

      let locationString = '';
      if (watermarkSettings.location.enabled && locationPermission?.granted) {
        try {
          const location = await Location.getCurrentPositionAsync({});
          locationString = `${location.coords.latitude.toFixed(6)}, ${location.coords.longitude.toFixed(6)}`;
        } catch (error) {
          console.log('Could not get location:', error);
        }
      }

      const newPhoto: RoomPhoto = {
        id: `photo_${Date.now()}`,
        uri: photo.uri,
        timestamp: new Date().toISOString(),
        location: locationString,
      };

      const updatedPhotos = [...photos, newPhoto];
      await savePhotos(updatedPhotos);

      setShowCamera(false);
      Alert.alert('Success', 'Photo saved successfully');
    } catch (error) {
      console.error('Error capturing photo:', error);
      Alert.alert('Error', 'Failed to capture photo');
    }
  };

  const handleDeletePhoto = (photoId: string) => {
    Alert.alert(
      'Delete Photo',
      'Are you sure you want to delete this photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updatedPhotos = photos.filter(p => p.id !== photoId);
            await savePhotos(updatedPhotos);
            if (selectedPhoto === photoId) {
              setSelectedPhoto(null);
            }
          },
        },
      ]
    );
  };

  if (showCamera) {
    return (
      <Modal visible={showCamera} animationType="slide">
        <View style={styles.cameraContainer}>
          <CameraView
            ref={setCameraRef}
            style={styles.camera}
            facing="back"
          />
          <View style={styles.cameraControls}>
            <Button
              title="Cancel"
              onPress={() => setShowCamera(false)}
              variant="outline"
              style={styles.cameraButton}
            />
            <Pressable onPress={capturePhoto} style={styles.captureButton}>
              <View style={styles.captureButtonInner} />
            </Pressable>
            <View style={styles.cameraButton} />
          </View>
        </View>
      </Modal>
    );
  }

  if (selectedPhoto) {
    const photo = photos.find(p => p.uri === selectedPhoto);
    return (
      <Modal visible={visible} animationType="fade" onRequestClose={() => setSelectedPhoto(null)}>
        <View style={styles.fullScreenContainer}>
          <View style={styles.fullScreenHeader}>
            <Pressable onPress={() => setSelectedPhoto(null)} hitSlop={8}>
              <X size={28} color={Colors.surface} />
            </Pressable>
            <Pressable onPress={() => photo && handleDeletePhoto(photo.id)} hitSlop={8}>
              <Trash2 size={24} color={Colors.danger} />
            </Pressable>
          </View>
          <Image source={{ uri: selectedPhoto }} style={styles.fullScreenImage} resizeMode="contain" />
          {photo && (
            <View style={styles.photoInfo}>
              <Text style={styles.photoInfoText}>
                {new Date(photo.timestamp).toLocaleString()}
              </Text>
              {photo.location && (
                <Text style={styles.photoInfoText}>{photo.location}</Text>
              )}
            </View>
          )}
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Photos - {roomName}</Text>
          <Pressable onPress={onClose} hitSlop={8}>
            <X size={28} color={Colors.textPrimary} />
          </Pressable>
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
          <Button
            title="Take Photo"
            onPress={handleTakePhoto}
            icon={<Camera size={20} color={Colors.surface} />}
            fullWidth
            style={styles.takePhotoButton}
          />

          {photos.length === 0 ? (
            <View style={styles.emptyState}>
              <Camera size={48} color={Colors.textSecondary} />
              <Text style={styles.emptyStateText}>No photos yet</Text>
              <Text style={styles.emptyStateSubtext}>
                Take a photo to get started
              </Text>
            </View>
          ) : (
            <View style={styles.photosGrid}>
              {photos.map(photo => (
                <Pressable
                  key={photo.id}
                  style={styles.photoCard}
                  onPress={() => setSelectedPhoto(photo.uri)}
                  onLongPress={() => handleDeletePhoto(photo.id)}
                >
                  <Image source={{ uri: photo.uri }} style={styles.photoThumbnail} />
                  <View style={styles.photoOverlay}>
                    <Text style={styles.photoDate}>
                      {new Date(photo.timestamp).toLocaleDateString()}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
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
  title: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  takePhotoButton: {
    marginBottom: Spacing.xl,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl * 2,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  photoCard: {
    width: (screenWidth - Spacing.lg * 2 - Spacing.md) / 2,
    aspectRatio: 1,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: Colors.muted,
  },
  photoThumbnail: {
    width: '100%',
    height: '100%',
  },
  photoOverlay: {
    position: 'absolute' as const,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: Spacing.sm,
  },
  photoDate: {
    fontSize: 10,
    color: Colors.surface,
    fontWeight: '600' as const,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: Colors.textPrimary,
  },
  camera: {
    flex: 1,
  },
  cameraControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.xl,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  cameraButton: {
    width: 80,
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: Colors.primary,
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
  },
  fullScreenContainer: {
    flex: 1,
    backgroundColor: Colors.textPrimary,
  },
  fullScreenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    paddingTop: Spacing.xxl,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  fullScreenImage: {
    flex: 1,
  },
  photoInfo: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  photoInfoText: {
    fontSize: 12,
    color: Colors.surface,
  },
});

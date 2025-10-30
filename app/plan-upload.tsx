import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Upload, FileText, X } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import { Plan, PlanLayer } from '@/types';
import Button from '@/components/Button';

export default function PlanUploadScreen() {
  const router = useRouter();
  const { selectedProject, buildings } = useApp();
  const { user } = useAuth();
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedBuilding, setSelectedBuilding] = useState('');
  const [selectedFloor, setSelectedFloor] = useState('');
  const [selectedLayer, setSelectedLayer] = useState<PlanLayer>('architectural');
  const [version, setVersion] = useState('1.0');
  const [isAsBuilt, setIsAsBuilt] = useState(false);
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [uploading, setUploading] = useState(false);

  const layers: { value: PlanLayer; label: string }[] = [
    { value: 'architectural', label: 'Architectural' },
    { value: 'structural', label: 'Structural' },
    { value: 'mechanical', label: 'Mechanical' },
    { value: 'electrical', label: 'Electrical' },
    { value: 'plumbing', label: 'Plumbing' },
    { value: 'landscape', label: 'Landscape' },
    { value: 'fire_protection', label: 'Fire Protection' },
    { value: 'other', label: 'Other' },
  ];

  const handlePickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setSelectedFile(result.assets[0]);
      }
    } catch (error) {
      console.error('Error picking file:', error);
      Alert.alert('Error', 'Failed to pick file');
    }
  };

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant permission to access photos');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled) {
        setSelectedFile(result.assets[0]);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleUpload = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a plan name');
      return;
    }

    if (!selectedBuilding) {
      Alert.alert('Error', 'Please select a building');
      return;
    }

    if (!selectedFile) {
      Alert.alert('Error', 'Please select a file');
      return;
    }

    if (!selectedProject || !user) return;

    setUploading(true);

    try {
      const building = buildings.find(b => b.id === selectedBuilding);
      const floor = building?.floors.find(f => f.id === selectedFloor);

      const fileType = selectedFile.mimeType?.startsWith('application/pdf') ? 'pdf' : 'image';

      const newPlan: Plan = {
        id: `plan_${Date.now()}`,
        projectId: selectedProject.id,
        buildingId: selectedBuilding,
        buildingName: building?.name || '',
        floorId: selectedFloor || undefined,
        floorName: floor?.name || undefined,
        name: name.trim(),
        description: description.trim() || undefined,
        layer: selectedLayer,
        version,
        fileUrl: selectedFile.uri,
        fileType,
        fileSize: selectedFile.size || 0,
        isAsBuilt,
        markups: [],
        uploadedBy: user.id,
        uploadedByName: user.name,
        uploadedAt: new Date().toISOString(),
        syncStatus: 'pending',
      };

      console.log('Plan uploaded:', newPlan);
      
      Alert.alert('Success', 'Plan uploaded successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      console.error('Error uploading plan:', error);
      Alert.alert('Error', 'Failed to upload plan');
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Upload Plan',
          headerStyle: { backgroundColor: Colors.background },
        }}
      />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.label}>Plan Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Ground Floor Plan"
            placeholderTextColor={Colors.textSecondary}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Optional description..."
            placeholderTextColor={Colors.textSecondary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Building *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {buildings.map((building) => (
              <TouchableOpacity
                key={building.id}
                style={[
                  styles.chip,
                  selectedBuilding === building.id && styles.chipActive,
                ]}
                onPress={() => {
                  setSelectedBuilding(building.id);
                  setSelectedFloor('');
                }}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedBuilding === building.id && styles.chipTextActive,
                  ]}
                >
                  {building.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {selectedBuilding && (
          <View style={styles.section}>
            <Text style={styles.label}>Floor (Optional)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {buildings
                .find((b) => b.id === selectedBuilding)
                ?.floors.map((floor) => (
                  <TouchableOpacity
                    key={floor.id}
                    style={[
                      styles.chip,
                      selectedFloor === floor.id && styles.chipActive,
                    ]}
                    onPress={() => setSelectedFloor(floor.id)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedFloor === floor.id && styles.chipTextActive,
                      ]}
                    >
                      {floor.name}
                    </Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.label}>Layer *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {layers.map((layer) => (
              <TouchableOpacity
                key={layer.value}
                style={[
                  styles.chip,
                  selectedLayer === layer.value && styles.chipActive,
                ]}
                onPress={() => setSelectedLayer(layer.value)}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedLayer === layer.value && styles.chipTextActive,
                  ]}
                >
                  {layer.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Version</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., 1.0"
            placeholderTextColor={Colors.textSecondary}
            value={version}
            onChangeText={setVersion}
          />
        </View>

        <View style={styles.section}>
          <TouchableOpacity
            style={styles.checkbox}
            onPress={() => setIsAsBuilt(!isAsBuilt)}
          >
            <View style={[styles.checkboxBox, isAsBuilt && styles.checkboxBoxChecked]}>
              {isAsBuilt && <Text style={styles.checkboxCheck}>✓</Text>}
            </View>
            <Text style={styles.checkboxLabel}>Mark as As-Built</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>File *</Text>
          {selectedFile ? (
            <View style={styles.filePreview}>
              <FileText size={32} color={Colors.primary} />
              <View style={styles.fileInfo}>
                <Text style={styles.fileName}>{selectedFile.name}</Text>
                <Text style={styles.fileSize}>
                  {((selectedFile.size || 0) / 1024 / 1024).toFixed(2)} MB
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedFile(null)}>
                <X size={24} color={Colors.danger} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.uploadButtons}>
              <Button
                title="Pick PDF"
                onPress={handlePickFile}
                variant="outline"
                style={styles.uploadButton}
              />
              <Button
                title="Pick Image"
                onPress={handlePickImage}
                variant="outline"
                style={styles.uploadButton}
              />
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Cancel"
          onPress={() => router.back()}
          variant="outline"
          style={styles.footerButton}
        />
        <Button
          title={uploading ? 'Uploading...' : 'Upload Plan'}
          onPress={handleUpload}
          disabled={uploading}
          style={styles.footerButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.muted,
  },
  label: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: 16,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.muted,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.muted,
    marginRight: Spacing.sm,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500' as const,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.muted,
    marginRight: Spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxBoxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkboxCheck: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold' as const,
  },
  checkboxLabel: {
    fontSize: 16,
    color: Colors.text,
  },
  filePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.muted,
  },
  fileInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  fileName: {
    fontSize: 16,
    fontWeight: '500' as const,
    color: Colors.text,
    marginBottom: 4,
  },
  fileSize: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  uploadButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  uploadButton: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    padding: Spacing.md,
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.muted,
  },
  footerButton: {
    flex: 1,
  },
});

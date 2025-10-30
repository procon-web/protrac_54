import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Alert } from 'react-native';
import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react-native';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import Button from '@/components/Button';
import { WeatherData, ConcreteTemperatureLog } from '@/types';
import { weatherService } from '@/services/weatherService';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSave: (log: Omit<ConcreteTemperatureLog, 'id' | 'createdAt'>) => void;
  date: string;
  projectId: string;
  buildingId: string;
  buildingName: string;
  floorId?: string;
  floorName?: string;
  roomId?: string;
  roomName?: string;
};

type TemperatureEntry = {
  time: string;
  ambientTemp: string;
  concreteTemp: string;
};

export default function ConcreteTemperatureModal({
  visible,
  onClose,
  onSave,
  date,
  projectId,
  buildingId,
  buildingName,
  floorId,
  floorName,
  roomId,
  roomName,
}: Props) {
  const [pourType, setPourType] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [notes, setNotes] = useState('');
  const [entries, setEntries] = useState<TemperatureEntry[]>([
    { time: '', ambientTemp: '', concreteTemp: '' },
  ]);

  const handleAddEntry = () => {
    setEntries([...entries, { time: '', ambientTemp: '', concreteTemp: '' }]);
  };

  const handleRemoveEntry = (index: number) => {
    if (entries.length === 1) {
      Alert.alert('Error', 'At least one temperature entry is required');
      return;
    }
    setEntries(entries.filter((_, i) => i !== index));
  };

  const handleUpdateEntry = (index: number, field: keyof TemperatureEntry, value: string) => {
    const newEntries = [...entries];
    newEntries[index][field] = value;
    setEntries(newEntries);
  };

  const handleSave = async () => {
    if (!pourType.trim()) {
      Alert.alert('Error', 'Please enter pour type');
      return;
    }

    if (!startTime.trim()) {
      Alert.alert('Error', 'Please enter start time');
      return;
    }

    const validEntries = entries.filter(
      (e) => e.time && e.ambientTemp && e.concreteTemp
    );

    if (validEntries.length === 0) {
      Alert.alert('Error', 'Please add at least one complete temperature entry');
      return;
    }

    const location = await weatherService.getProjectLocation(projectId);
    
    const temperatures = await Promise.all(
      validEntries.map(async (entry) => {
        let weatherData: WeatherData | null = null;
        
        if (location) {
          const entryDateTime = new Date(`${date}T${entry.time}`);
          weatherData = await weatherService.getHistoricalWeather(location, entryDateTime);
        }

        return {
          time: entry.time,
          ambientTemp: parseFloat(entry.ambientTemp),
          concreteTemp: parseFloat(entry.concreteTemp),
          weatherData: weatherData || {
            temperature: parseFloat(entry.ambientTemp),
            feelsLike: parseFloat(entry.ambientTemp),
            humidity: 0,
            pressure: 0,
            windSpeed: 0,
            windDirection: 0,
            cloudCoverage: 0,
            visibility: 10000,
            description: 'Unknown',
            mainCondition: 'Unknown',
            icon: '01d',
            timestamp: new Date().toISOString(),
          },
        };
      })
    );

    onSave({
      date,
      projectId,
      buildingId,
      buildingName,
      floorId,
      floorName,
      roomId,
      roomName,
      pourType: pourType.trim(),
      startTime: startTime.trim(),
      endTime: endTime.trim() || undefined,
      temperatures,
      notes: notes.trim() || undefined,
      createdBy: 'user1',
      createdByName: 'Current User',
    });

    resetForm();
    onClose();
  };

  const resetForm = () => {
    setPourType('');
    setStartTime('');
    setEndTime('');
    setNotes('');
    setEntries([{ time: '', ambientTemp: '', concreteTemp: '' }]);
  };

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Concrete Temperature Log</Text>
            <Text style={styles.subtitle}>{buildingName}</Text>
          </View>
          <Pressable onPress={handleCancel}>
            <X size={24} color={Colors.textPrimary} />
          </Pressable>
        </View>

        <ScrollView style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.label}>Pour Type</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Foundation, Column, Slab"
              placeholderTextColor={Colors.textSecondary}
              value={pourType}
              onChangeText={setPourType}
            />
          </View>

          <View style={styles.timeRow}>
            <View style={styles.timeField}>
              <Text style={styles.label}>Start Time</Text>
              <TextInput
                style={styles.input}
                placeholder="HH:MM"
                placeholderTextColor={Colors.textSecondary}
                value={startTime}
                onChangeText={setStartTime}
              />
            </View>
            <View style={styles.timeField}>
              <Text style={styles.label}>End Time (Optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="HH:MM"
                placeholderTextColor={Colors.textSecondary}
                value={endTime}
                onChangeText={setEndTime}
              />
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Temperature Readings</Text>
              <Pressable style={styles.addButton} onPress={handleAddEntry}>
                <Plus size={16} color={Colors.surface} />
                <Text style={styles.addButtonText}>Add Reading</Text>
              </Pressable>
            </View>

            {entries.map((entry, index) => (
              <View key={index} style={styles.entryCard}>
                <View style={styles.entryHeader}>
                  <Text style={styles.entryNumber}>Reading {index + 1}</Text>
                  {entries.length > 1 && (
                    <Pressable
                      style={styles.removeButton}
                      onPress={() => handleRemoveEntry(index)}
                    >
                      <Trash2 size={16} color={Colors.danger} />
                    </Pressable>
                  )}
                </View>

                <View style={styles.entryFields}>
                  <View style={styles.entryField}>
                    <Text style={styles.entryLabel}>Time</Text>
                    <TextInput
                      style={styles.entryInput}
                      placeholder="HH:MM"
                      placeholderTextColor={Colors.textSecondary}
                      value={entry.time}
                      onChangeText={(value) => handleUpdateEntry(index, 'time', value)}
                    />
                  </View>
                  <View style={styles.entryField}>
                    <Text style={styles.entryLabel}>Ambient °C</Text>
                    <TextInput
                      style={styles.entryInput}
                      placeholder="°C"
                      placeholderTextColor={Colors.textSecondary}
                      value={entry.ambientTemp}
                      onChangeText={(value) => handleUpdateEntry(index, 'ambientTemp', value)}
                      keyboardType="decimal-pad"
                    />
                  </View>
                  <View style={styles.entryField}>
                    <Text style={styles.entryLabel}>Concrete °C</Text>
                    <TextInput
                      style={styles.entryInput}
                      placeholder="°C"
                      placeholderTextColor={Colors.textSecondary}
                      value={entry.concreteTemp}
                      onChangeText={(value) => handleUpdateEntry(index, 'concreteTemp', value)}
                      keyboardType="decimal-pad"
                    />
                  </View>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Notes (Optional)</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Additional notes about the pour..."
              placeholderTextColor={Colors.textSecondary}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Button title="Cancel" onPress={handleCancel} variant="outline" fullWidth />
          <Button title="Save Log" onPress={handleSave} fullWidth />
        </View>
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
    alignItems: 'flex-start',
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  title: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
  },
  timeRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  timeField: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: radius.sm,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.surface,
  },
  entryCard: {
    backgroundColor: Colors.surface,
    borderRadius: radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  entryNumber: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  removeButton: {
    padding: Spacing.xs,
  },
  entryFields: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  entryField: {
    flex: 1,
  },
  entryLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  entryInput: {
    height: 40,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.sm,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.background,
  },
  textArea: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
});

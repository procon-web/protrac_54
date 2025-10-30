import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Alert } from 'react-native';
import { useState } from 'react';
import { X } from 'lucide-react-native';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import Button from '@/components/Button';
import { WeatherData, WeatherDelay } from '@/types';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSave: (delay: Omit<WeatherDelay, 'id' | 'createdAt'>) => void;
  weatherData: WeatherData;
  date: string;
  projectId: string;
  buildingId?: string;
};

const DELAY_REASONS = [
  { value: 'rain' as const, label: 'Rain' },
  { value: 'storm' as const, label: 'Storm' },
  { value: 'wind' as const, label: 'High Winds' },
  { value: 'temperature' as const, label: 'Extreme Temperature' },
  { value: 'other' as const, label: 'Other' },
];

export default function WeatherDelayModal({
  visible,
  onClose,
  onSave,
  weatherData,
  date,
  projectId,
  buildingId,
}: Props) {
  const [reason, setReason] = useState<WeatherDelay['reason']>('rain');
  const [description, setDescription] = useState('');
  const [delayHours, setDelayHours] = useState('');
  const [affectedActivities, setAffectedActivities] = useState('');

  const handleSave = () => {
    if (!description.trim()) {
      Alert.alert('Error', 'Please enter a description');
      return;
    }

    if (!delayHours || parseInt(delayHours) <= 0) {
      Alert.alert('Error', 'Please enter valid delay hours');
      return;
    }

    const activities = affectedActivities
      .split('\n')
      .map(a => a.trim())
      .filter(a => a.length > 0);

    if (activities.length === 0) {
      Alert.alert('Error', 'Please enter at least one affected activity');
      return;
    }

    onSave({
      date,
      projectId,
      buildingId,
      reason,
      description: description.trim(),
      delayHours: parseInt(delayHours),
      weatherData,
      affectedActivities: activities,
      createdBy: 'user1',
      createdByName: 'Current User',
    });

    setReason('rain');
    setDescription('');
    setDelayHours('');
    setAffectedActivities('');
    onClose();
  };

  const handleCancel = () => {
    setReason('rain');
    setDescription('');
    setDelayHours('');
    setAffectedActivities('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Log Weather Delay</Text>
          <Pressable onPress={handleCancel}>
            <X size={24} color={Colors.textPrimary} />
          </Pressable>
        </View>

        <ScrollView style={styles.content}>
          <View style={styles.weatherInfo}>
            <Text style={styles.weatherLabel}>Current Weather</Text>
            <Text style={styles.weatherText}>
              {weatherData.description}, {weatherData.temperature}°C
            </Text>
            <Text style={styles.weatherDetails}>
              Wind: {weatherData.windSpeed} m/s | Humidity: {weatherData.humidity}% | Visibility:{' '}
              {(weatherData.visibility / 1000).toFixed(1)} km
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Delay Reason</Text>
            <View style={styles.reasonButtons}>
              {DELAY_REASONS.map((r) => (
                <Pressable
                  key={r.value}
                  style={[
                    styles.reasonButton,
                    reason === r.value && styles.reasonButtonSelected,
                  ]}
                  onPress={() => setReason(r.value)}
                >
                  <Text
                    style={[
                      styles.reasonButtonText,
                      reason === r.value && styles.reasonButtonTextSelected,
                    ]}
                  >
                    {r.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Describe the weather conditions and impact..."
              placeholderTextColor={Colors.textSecondary}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Delay Hours</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter delay in hours"
              placeholderTextColor={Colors.textSecondary}
              value={delayHours}
              onChangeText={setDelayHours}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Affected Activities (one per line)</Text>
            <TextInput
              style={styles.textArea}
              placeholder="e.g., Concrete pouring&#10;Crane operations&#10;External works"
              placeholderTextColor={Colors.textSecondary}
              value={affectedActivities}
              onChangeText={setAffectedActivities}
              multiline
              numberOfLines={5}
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Button title="Cancel" onPress={handleCancel} variant="outline" fullWidth />
          <Button title="Save Delay" onPress={handleSave} fullWidth />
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
    alignItems: 'center',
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
  content: {
    flex: 1,
    padding: Spacing.lg,
  },
  weatherInfo: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: radius.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  weatherLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  weatherText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  weatherDetails: {
    fontSize: 12,
    color: Colors.textSecondary,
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
  reasonButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  reasonButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: Colors.outline,
    backgroundColor: Colors.surface,
  },
  reasonButtonSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  reasonButtonText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  reasonButtonTextSelected: {
    color: Colors.surface,
    fontWeight: '600' as const,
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
  textArea: {
    minHeight: 100,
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

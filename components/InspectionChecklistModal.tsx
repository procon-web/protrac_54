import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useState } from 'react';
import { CheckCircle2, XCircle, Minus, Camera, X } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import { InspectionChecklistItem } from '@/types';

type Props = {
  visible: boolean;
  onClose: () => void;
  checklist: InspectionChecklistItem[];
  onSave: (checklist: InspectionChecklistItem[]) => void;
  userName?: string;
  readonly?: boolean;
};

export default function InspectionChecklistModal({
  visible,
  onClose,
  checklist: initialChecklist,
  onSave,
  userName,
  readonly = false,
}: Props) {
  const [checklist, setChecklist] = useState<InspectionChecklistItem[]>(initialChecklist);

  const handleStatusChange = (id: string, status: InspectionChecklistItem['status']) => {
    if (readonly) return;

    setChecklist(prev =>
      prev.map(item =>
        item.id === id
          ? {
              ...item,
              status,
              inspectedBy: userName || 'Unknown',
              inspectedByName: userName || 'Unknown',
              inspectedAt: new Date().toISOString(),
            }
          : item
      )
    );
  };

  const handleNotesChange = (id: string, notes: string) => {
    if (readonly) return;

    setChecklist(prev =>
      prev.map(item => (item.id === id ? { ...item, notes } : item))
    );
  };

  const handleAddPhoto = async (id: string) => {
    if (readonly) return;

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setChecklist(prev =>
        prev.map(item =>
          item.id === id
            ? { ...item, photos: [...(item.photos || []), result.assets[0].uri] }
            : item
        )
      );
    }
  };

  const handleRemovePhoto = (itemId: string, photoIndex: number) => {
    if (readonly) return;

    setChecklist(prev =>
      prev.map(item =>
        item.id === itemId
          ? { ...item, photos: item.photos?.filter((_, i) => i !== photoIndex) }
          : item
      )
    );
  };

  const handleSave = () => {
    const incomplete = checklist.filter(item => item.status === 'pending').length;

    if (incomplete > 0) {
      Alert.alert(
        'Incomplete Checklist',
        `${incomplete} item(s) are still pending. Do you want to save anyway?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Save',
            onPress: () => {
              onSave(checklist);
              onClose();
            },
          },
        ]
      );
      return;
    }

    onSave(checklist);
    onClose();
  };



  const stats = {
    total: checklist.length,
    pass: checklist.filter(item => item.status === 'pass').length,
    fail: checklist.filter(item => item.status === 'fail').length,
    pending: checklist.filter(item => item.status === 'pending').length,
    na: checklist.filter(item => item.status === 'na').length,
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.title}>Inspection Checklist</Text>
            <View style={styles.statsRow}>
              <View style={styles.statBadge}>
                <Text style={[styles.statText, { color: Colors.success }]}>
                  {stats.pass} Pass
                </Text>
              </View>
              <View style={styles.statBadge}>
                <Text style={[styles.statText, { color: Colors.danger }]}>
                  {stats.fail} Fail
                </Text>
              </View>
              <View style={styles.statBadge}>
                <Text style={[styles.statText, { color: Colors.textSecondary }]}>
                  {stats.pending} Pending
                </Text>
              </View>
            </View>
          </View>
          <Pressable onPress={onClose} testID="close-checklist">
            <X size={24} color={Colors.textPrimary} />
          </Pressable>
        </View>

        <ScrollView style={styles.content}>
          {checklist.map((item, index) => (
            <Card key={item.id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemNumber}>{index + 1}.</Text>
                <View style={styles.itemContent}>
                  <Text style={styles.itemDescription}>{item.description}</Text>
                  <Text style={styles.itemCriteria}>{item.criteria}</Text>
                </View>
              </View>

              <View style={styles.statusButtons}>
                <Pressable
                  style={[
                    styles.statusButton,
                    item.status === 'pass' && styles.statusButtonActive,
                    { borderColor: Colors.success },
                  ]}
                  onPress={() => handleStatusChange(item.id, 'pass')}
                  disabled={readonly}
                >
                  <CheckCircle2 size={20} color={Colors.success} />
                  <Text
                    style={[
                      styles.statusButtonText,
                      item.status === 'pass' && { color: Colors.success },
                    ]}
                  >
                    Pass
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.statusButton,
                    item.status === 'fail' && styles.statusButtonActive,
                    { borderColor: Colors.danger },
                  ]}
                  onPress={() => handleStatusChange(item.id, 'fail')}
                  disabled={readonly}
                >
                  <XCircle size={20} color={Colors.danger} />
                  <Text
                    style={[
                      styles.statusButtonText,
                      item.status === 'fail' && { color: Colors.danger },
                    ]}
                  >
                    Fail
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.statusButton,
                    item.status === 'na' && styles.statusButtonActive,
                    { borderColor: Colors.textSecondary },
                  ]}
                  onPress={() => handleStatusChange(item.id, 'na')}
                  disabled={readonly}
                >
                  <Minus size={20} color={Colors.textSecondary} />
                  <Text
                    style={[
                      styles.statusButtonText,
                      item.status === 'na' && { color: Colors.textSecondary },
                    ]}
                  >
                    N/A
                  </Text>
                </Pressable>
              </View>

              {item.inspectedAt && (
                <Text style={styles.inspectionInfo}>
                  Inspected by {item.inspectedByName} on{' '}
                  {new Date(item.inspectedAt).toLocaleString()}
                </Text>
              )}

              <TextInput
                style={styles.notesInput}
                placeholder="Add notes..."
                placeholderTextColor={Colors.textSecondary}
                value={item.notes || ''}
                onChangeText={text => handleNotesChange(item.id, text)}
                multiline
                editable={!readonly}
              />

              {!readonly && (
                <Pressable
                  style={styles.addPhotoButton}
                  onPress={() => handleAddPhoto(item.id)}
                >
                  <Camera size={20} color={Colors.primary} />
                  <Text style={styles.addPhotoText}>Add Photo</Text>
                </Pressable>
              )}

              {item.photos && item.photos.length > 0 && (
                <View style={styles.photoGrid}>
                  {item.photos.map((photo, photoIndex) => (
                    <View key={photoIndex} style={styles.photoContainer}>
                      <Image source={{ uri: photo }} style={styles.photoThumb} />
                      {!readonly && (
                        <Pressable
                          style={styles.photoRemove}
                          onPress={() => handleRemovePhoto(item.id, photoIndex)}
                        >
                          <X size={16} color={Colors.surface} />
                        </Pressable>
                      )}
                    </View>
                  ))}
                </View>
              )}
            </Card>
          ))}
        </ScrollView>

        <View style={styles.footer}>
          {!readonly ? (
            <>
              <View style={styles.footerButton}>
                <Button title="Cancel" onPress={onClose} variant="outline" fullWidth />
              </View>
              <View style={styles.footerButton}>
                <Button title="Save Checklist" onPress={handleSave} fullWidth />
              </View>
            </>
          ) : (
            <Button title="Close" onPress={onClose} fullWidth />
          )}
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
  headerContent: {
    flex: 1,
    marginRight: Spacing.md,
  },
  title: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  statBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
    backgroundColor: Colors.muted,
  },
  statText: {
    fontSize: 12,
    fontWeight: '600' as const,
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
  },
  itemCard: {
    marginBottom: Spacing.lg,
  },
  itemHeader: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  itemNumber: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginRight: Spacing.sm,
  },
  itemContent: {
    flex: 1,
  },
  itemDescription: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  itemCriteria: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  statusButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  statusButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.md,
    borderWidth: 2,
    borderRadius: radius.sm,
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
  inspectionInfo: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontStyle: 'italic' as const,
    marginBottom: Spacing.sm,
  },
  notesInput: {
    height: 60,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
    textAlignVertical: 'top',
    marginBottom: Spacing.sm,
  },
  addPhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: radius.sm,
    backgroundColor: `${Colors.primary}10`,
  },
  addPhotoText: {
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
  footer: {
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
});

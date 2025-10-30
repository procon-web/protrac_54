import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Switch } from 'react-native';
import { X, FileText, FileSpreadsheet, FileType, ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import Button from '@/components/Button';
import { ReportConfig, ReportFormat, ReportTemplate } from '@/utils/reportGeneration';

type ReportConfigModalProps = {
  visible: boolean;
  onClose: () => void;
  onGenerate: (config: ReportConfig, selectedIds: string[]) => void;
  defaultConfig?: Partial<ReportConfig>;
  availableItems?: Array<{ id: string; title: string; status?: string; severity?: string }>;
};

export default function ReportConfigModal({
  visible,
  onClose,
  onGenerate,
  defaultConfig,
  availableItems = [],
}: ReportConfigModalProps) {
  const [config, setConfig] = useState<ReportConfig>({
    format: defaultConfig?.format || 'pdf',
    template: defaultConfig?.template || 'standard',
    includePhotos: defaultConfig?.includePhotos ?? true,
    includeComments: defaultConfig?.includeComments ?? true,
    includeSignatures: defaultConfig?.includeSignatures ?? false,
    orientation: defaultConfig?.orientation || 'portrait',
    watermark: defaultConfig?.watermark ?? false,
    deliveryMethod: defaultConfig?.deliveryMethod || 'download',
    emailRecipients: defaultConfig?.emailRecipients || [],
  });

  const [showFormatPicker, setShowFormatPicker] = useState(false);
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  const [showOrientationPicker, setShowOrientationPicker] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);

  const formats: { id: ReportFormat; name: string; icon: any }[] = [
    { id: 'pdf', name: 'PDF Document', icon: FileText },
    { id: 'docx', name: 'Word Document', icon: FileType },
    { id: 'csv', name: 'CSV Spreadsheet', icon: FileSpreadsheet },
    { id: 'excel', name: 'Excel Spreadsheet', icon: FileSpreadsheet },
  ];

  const templates: { id: ReportTemplate; name: string; description: string }[] = [
    { id: 'standard', name: 'Standard', description: 'Basic report with all details' },
    { id: 'detailed', name: 'Detailed', description: 'Comprehensive report with extra information' },
    { id: 'summary', name: 'Summary', description: 'High-level overview only' },
    { id: 'executive', name: 'Executive', description: 'Executive summary for stakeholders' },
  ];

  const orientations = [
    { id: 'portrait' as const, name: 'Portrait' },
    { id: 'landscape' as const, name: 'Landscape' },
  ];

  const handleAddEmail = () => {
    if (emailInput && emailInput.includes('@')) {
      setConfig(prev => ({
        ...prev,
        emailRecipients: [...(prev.emailRecipients || []), emailInput],
      }));
      setEmailInput('');
    }
  };

  const handleRemoveEmail = (email: string) => {
    setConfig(prev => ({
      ...prev,
      emailRecipients: (prev.emailRecipients || []).filter(e => e !== email),
    }));
  };

  const handleGenerate = () => {
    if (selectedItemIds.length === 0 && availableItems.length > 0) {
      return;
    }
    onGenerate(config, selectedItemIds);
    onClose();
    setSelectedItemIds([]);
    setSelectAll(false);
  };

  const handleToggleItem = (id: string) => {
    setSelectedItemIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleToggleAll = () => {
    if (selectAll) {
      setSelectedItemIds([]);
      setSelectAll(false);
    } else {
      setSelectedItemIds(availableItems.map(item => item.id));
      setSelectAll(true);
    }
  };

  const selectedFormat = formats.find(f => f.id === config.format);
  const selectedTemplate = templates.find(t => t.id === config.template);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Generate Report</Text>
          <Pressable onPress={onClose} testID="close-report-config">
            <X size={24} color={Colors.textPrimary} />
          </Pressable>
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Format & Template</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Report Format</Text>
              <Pressable
                style={styles.picker}
                onPress={() => setShowFormatPicker(true)}
              >
                <View style={styles.pickerContent}>
                  {selectedFormat && <selectedFormat.icon size={20} color={Colors.primary} />}
                  <Text style={styles.pickerText}>{selectedFormat?.name}</Text>
                </View>
                <ChevronDown size={20} color={Colors.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Report Template</Text>
              <Pressable
                style={styles.picker}
                onPress={() => setShowTemplatePicker(true)}
              >
                <View style={styles.pickerContentColumn}>
                  <Text style={styles.pickerText}>{selectedTemplate?.name}</Text>
                  <Text style={styles.pickerDescription}>{selectedTemplate?.description}</Text>
                </View>
                <ChevronDown size={20} color={Colors.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Page Orientation</Text>
              <Pressable
                style={styles.picker}
                onPress={() => setShowOrientationPicker(true)}
              >
                <Text style={styles.pickerText}>
                  {orientations.find(o => o.id === config.orientation)?.name}
                </Text>
                <ChevronDown size={20} color={Colors.textSecondary} />
              </Pressable>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Content Options</Text>
            
            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <Text style={styles.switchLabelText}>Include Photos</Text>
                <Text style={styles.switchLabelDescription}>
                  Add all attached photos to the report
                </Text>
              </View>
              <Switch
                value={config.includePhotos}
                onValueChange={(value) => setConfig(prev => ({ ...prev, includePhotos: value }))}
                trackColor={{ false: Colors.outline, true: Colors.primary }}
                thumbColor={Colors.surface}
              />
            </View>

            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <Text style={styles.switchLabelText}>Include Comments</Text>
                <Text style={styles.switchLabelDescription}>
                  Add all comments and activity logs
                </Text>
              </View>
              <Switch
                value={config.includeComments}
                onValueChange={(value) => setConfig(prev => ({ ...prev, includeComments: value }))}
                trackColor={{ false: Colors.outline, true: Colors.primary }}
                thumbColor={Colors.surface}
              />
            </View>

            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <Text style={styles.switchLabelText}>Add Watermark</Text>
                <Text style={styles.switchLabelDescription}>
                  Add draft watermark to the report
                </Text>
              </View>
              <Switch
                value={config.watermark}
                onValueChange={(value) => setConfig(prev => ({ ...prev, watermark: value }))}
                trackColor={{ false: Colors.outline, true: Colors.primary }}
                thumbColor={Colors.surface}
              />
            </View>
          </View>

          {availableItems.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Select Items to Include</Text>
                <Pressable
                  style={styles.selectAllButton}
                  onPress={handleToggleAll}
                >
                  <Text style={styles.selectAllText}>
                    {selectAll ? 'Deselect All' : 'Select All'}
                  </Text>
                </Pressable>
              </View>
              
              <View style={styles.itemsList}>
                {availableItems.map(item => (
                  <Pressable
                    key={item.id}
                    style={styles.itemRow}
                    onPress={() => handleToggleItem(item.id)}
                  >
                    <View style={[
                      styles.checkbox,
                      selectedItemIds.includes(item.id) && styles.checkboxActive
                    ]}>
                      {selectedItemIds.includes(item.id) && (
                        <Text style={styles.checkmark}>✓</Text>
                      )}
                    </View>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemTitle}>{item.title}</Text>
                      {item.status && (
                        <View style={styles.itemMeta}>
                          <Text style={styles.itemMetaText}>Status: {item.status}</Text>
                          {item.severity && (
                            <Text style={styles.itemMetaText}>• Severity: {item.severity}</Text>
                          )}
                        </View>
                      )}
                    </View>
                  </Pressable>
                ))}
              </View>
              
              <Text style={styles.selectionCount}>
                {selectedItemIds.length} of {availableItems.length} items selected
              </Text>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Delivery Method</Text>
            
            <View style={styles.deliveryOptions}>
              <Pressable
                style={[
                  styles.deliveryOption,
                  config.deliveryMethod === 'download' && styles.deliveryOptionActive,
                ]}
                onPress={() => setConfig(prev => ({ ...prev, deliveryMethod: 'download' }))}
              >
                <Text style={[
                  styles.deliveryOptionText,
                  config.deliveryMethod === 'download' && styles.deliveryOptionTextActive,
                ]}>
                  Download Only
                </Text>
              </Pressable>
              
              <Pressable
                style={[
                  styles.deliveryOption,
                  config.deliveryMethod === 'email' && styles.deliveryOptionActive,
                ]}
                onPress={() => setConfig(prev => ({ ...prev, deliveryMethod: 'email' }))}
              >
                <Text style={[
                  styles.deliveryOptionText,
                  config.deliveryMethod === 'email' && styles.deliveryOptionTextActive,
                ]}>
                  Email Only
                </Text>
              </Pressable>
              
              <Pressable
                style={[
                  styles.deliveryOption,
                  config.deliveryMethod === 'both' && styles.deliveryOptionActive,
                ]}
                onPress={() => setConfig(prev => ({ ...prev, deliveryMethod: 'both' }))}
              >
                <Text style={[
                  styles.deliveryOptionText,
                  config.deliveryMethod === 'both' && styles.deliveryOptionTextActive,
                ]}>
                  Both
                </Text>
              </Pressable>
            </View>

            {(config.deliveryMethod === 'email' || config.deliveryMethod === 'both') && (
              <View style={styles.emailSection}>
                <Text style={styles.label}>Email Recipients</Text>
                <View style={styles.emailInputRow}>
                  <TextInput
                    style={styles.emailInput}
                    placeholder="Enter email address"
                    placeholderTextColor={Colors.textSecondary}
                    value={emailInput}
                    onChangeText={setEmailInput}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                  <Pressable style={styles.emailAddButton} onPress={handleAddEmail}>
                    <Text style={styles.emailAddButtonText}>Add</Text>
                  </Pressable>
                </View>
                
                {config.emailRecipients && config.emailRecipients.length > 0 && (
                  <View style={styles.emailList}>
                    {config.emailRecipients.map((email, index) => (
                      <View key={index} style={styles.emailChip}>
                        <Text style={styles.emailChipText}>{email}</Text>
                        <Pressable onPress={() => handleRemoveEmail(email)}>
                          <X size={16} color={Colors.textSecondary} />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.footerButton}>
            <Button
              title="Cancel"
              onPress={onClose}
              variant="outline"
              fullWidth
            />
          </View>
          <View style={styles.footerButton}>
            <Button
              title={`Generate Report${availableItems.length > 0 ? ` (${selectedItemIds.length})` : ''}`}
              onPress={handleGenerate}
              fullWidth
              disabled={availableItems.length > 0 && selectedItemIds.length === 0}
            />
          </View>
        </View>
      </View>

      <Modal
        visible={showFormatPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFormatPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowFormatPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerModalTitle}>Select Format</Text>
            {formats.map(format => (
              <Pressable
                key={format.id}
                style={styles.pickerModalItem}
                onPress={() => {
                  setConfig(prev => ({ ...prev, format: format.id }));
                  setShowFormatPicker(false);
                }}
              >
                <format.icon size={20} color={Colors.primary} />
                <Text style={styles.pickerModalItemText}>{format.name}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={showTemplatePicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTemplatePicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowTemplatePicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerModalTitle}>Select Template</Text>
            {templates.map(template => (
              <Pressable
                key={template.id}
                style={styles.pickerModalItem}
                onPress={() => {
                  setConfig(prev => ({ ...prev, template: template.id }));
                  setShowTemplatePicker(false);
                }}
              >
                <View style={styles.pickerModalItemContent}>
                  <Text style={styles.pickerModalItemText}>{template.name}</Text>
                  <Text style={styles.pickerModalItemDescription}>{template.description}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={showOrientationPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowOrientationPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowOrientationPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerModalTitle}>Select Orientation</Text>
            {orientations.map(orientation => (
              <Pressable
                key={orientation.id}
                style={styles.pickerModalItem}
                onPress={() => {
                  setConfig(prev => ({ ...prev, orientation: orientation.id }));
                  setShowOrientationPicker(false);
                }}
              >
                <Text style={styles.pickerModalItemText}>{orientation.name}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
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
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  formGroup: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  picker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    minHeight: 48,
  },
  pickerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  pickerContentColumn: {
    flex: 1,
  },
  pickerText: {
    fontSize: 14,
    color: Colors.textPrimary,
    fontWeight: '500' as const,
  },
  pickerDescription: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  switchLabel: {
    flex: 1,
    marginRight: Spacing.md,
  },
  switchLabelText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  switchLabelDescription: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  deliveryOptions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  deliveryOption: {
    flex: 1,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  deliveryOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}15`,
  },
  deliveryOptionText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
  },
  deliveryOptionTextActive: {
    color: Colors.primary,
  },
  emailSection: {
    marginTop: Spacing.lg,
  },
  emailInputRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  emailInput: {
    flex: 1,
    height: 48,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  emailAddButton: {
    paddingHorizontal: Spacing.lg,
    height: 48,
    backgroundColor: Colors.primary,
    borderRadius: radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emailAddButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.surface,
  },
  emailList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  emailChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.muted,
    borderRadius: 16,
  },
  emailChipText: {
    fontSize: 13,
    color: Colors.textPrimary,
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
  pickerModalTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  pickerModalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  pickerModalItemContent: {
    flex: 1,
  },
  pickerModalItemText: {
    fontSize: 16,
    color: Colors.textPrimary,
    fontWeight: '500' as const,
  },
  pickerModalItemDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  selectAllButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: radius.sm,
  },
  selectAllText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  itemsList: {
    maxHeight: 300,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: Colors.outline,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  checkboxActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkmark: {
    fontSize: 16,
    color: Colors.surface,
    fontWeight: 'bold' as const,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  itemMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  itemMetaText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  selectionCount: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
});

import { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Switch,
  Platform,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Send, Plus, X, Trash2 } from 'lucide-react-native';
import { Picker } from '@react-native-picker/picker';
import * as DocumentPicker from 'expo-document-picker';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { useAnnouncements } from '@/contexts/AnnouncementContext';
import { useGroups } from '@/contexts/GroupContext';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import Button from '@/components/Button';
import DatePicker from '@/components/DatePicker';
import { useLanguage } from '@/contexts/LanguageContext';

type RecipientType = 'all' | 'project' | 'user' | 'role' | 'group';

export default function AnnouncementComposeScreen() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { selectedProject, projects } = useApp();
  const { createAnnouncement, getUserPermissions } = useAnnouncements();
  const { groups } = useGroups();
  const router = useRouter();

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState<'normal' | 'important' | 'urgent'>('normal');
  const [recipientType, setRecipientType] = useState<RecipientType>('all');
  const [selectedProjects, setSelectedProjects] = useState<string[]>(
    selectedProject ? [selectedProject.id] : []
  );
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [mandatoryResponse, setMandatoryResponse] = useState(false);
  const [responseDeadline, setResponseDeadline] = useState<string>('');
  const [acceptResponses, setAcceptResponses] = useState(true);

  const [hasPoll, setHasPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
  const [multipleChoice, setMultipleChoice] = useState(false);

  const [hasForm, setHasForm] = useState(false);
  const [formFields, setFormFields] = useState<{
    id: string;
    label: string;
    type: 'text' | 'textarea' | 'checkbox' | 'radio';
    required: boolean;
    options?: string[];
  }[]>([]);

  const [attachments, setAttachments] = useState<{
    id: string;
    name: string;
    size: number;
    uri: string;
    mimeType: string;
  }[]>([]);

  const permissions = useMemo(() => {
    if (!user) return { canCreate: false, canSendToAllProjects: false, allowedProjectIds: [] };
    return getUserPermissions(user);
  }, [user, getUserPermissions]);

  const availableProjects = useMemo(() => {
    if (!user) return [];
    
    if (user.role === 'superuser') {
      return projects;
    }
    
    if (user.role === 'admin') {
      return projects.filter(p => p.clientId === user.companyId);
    }
    
    if (permissions.canSendToAllProjects) {
      return projects;
    }
    
    if (permissions.allowedProjectIds.length > 0) {
      return projects.filter(p => permissions.allowedProjectIds.includes(p.id));
    }
    
    return selectedProject ? [selectedProject] : [];
  }, [user, projects, selectedProject, permissions]);

  if (!user || !permissions.canCreate) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: t.qrCodes.accessDenied, headerShown: true }} />
        <View style={styles.accessDenied}>
          <Text style={styles.accessDeniedText}>You do not have permission to create announcements</Text>
        </View>
      </View>
    );
  }

  const handleAddPollOption = () => {
    setPollOptions([...pollOptions, '']);
  };

  const handleRemovePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== index));
    }
  };

  const handleUpdatePollOption = (index: number, value: string) => {
    const updated = [...pollOptions];
    updated[index] = value;
    setPollOptions(updated);
  };

  const handleAddFormField = () => {
    const newField = {
      id: `field_${Date.now()}`,
      label: '',
      type: 'text' as const,
      required: false,
    };
    setFormFields([...formFields, newField]);
  };

  const handleRemoveFormField = (index: number) => {
    setFormFields(formFields.filter((_, i) => i !== index));
  };

  const handleUpdateFormField = (index: number, updates: Partial<typeof formFields[0]>) => {
    const updated = [...formFields];
    updated[index] = { ...updated[index], ...updates };
    setFormFields(updated);
  };

  const handleSend = async () => {
    if (!subject.trim()) {
      Alert.alert('Error', 'Please enter a subject');
      return;
    }

    if (!message.trim()) {
      Alert.alert('Error', 'Please enter a message');
      return;
    }

    if (recipientType === 'project' && selectedProjects.length === 0) {
      Alert.alert('Error', 'Please select at least one project');
      return;
    }

    if (recipientType === 'group' && selectedGroups.length === 0) {
      Alert.alert('Error', 'Please select at least one group');
      return;
    }

    if (hasPoll) {
      if (!pollQuestion.trim()) {
        Alert.alert('Error', 'Please enter a poll question');
        return;
      }
      const validOptions = pollOptions.filter(opt => opt.trim());
      if (validOptions.length < 2) {
        Alert.alert('Error', 'Please provide at least 2 poll options');
        return;
      }
    }

    if (hasForm && formFields.length === 0) {
      Alert.alert('Error', 'Please add at least one form field');
      return;
    }

    try {
      const recipients = [];
      if (recipientType === 'all') {
        recipients.push({ type: 'all' as const, id: 'all', name: 'All Users' });
      } else if (recipientType === 'project') {
        recipients.push(
          ...selectedProjects.map(projectId => {
            const project = projects.find(p => p.id === projectId);
            return {
              type: 'project' as const,
              id: projectId,
              name: project?.name || 'Unknown',
            };
          })
        );
      } else if (recipientType === 'group') {
        recipients.push(
          ...selectedGroups.map(groupId => {
            const group = groups.find(g => g.id === groupId);
            return {
              type: 'group' as const,
              id: groupId,
              name: group?.name || 'Unknown',
            };
          })
        );
      }

      const announcement: any = {
        subject,
        message,
        priority,
        recipients,
        projectIds: selectedProjects,
        createdBy: user.id,
        createdByName: user.name,
        createdByCompany: user.companyName || 'Unknown',
        attachments: attachments.map(att => ({
          id: att.id,
          name: att.name,
          size: att.size,
          uri: att.uri,
          mimeType: att.mimeType,
          uploadedAt: new Date().toISOString(),
        })),
        responseSettings: {
          allowResponses: acceptResponses,
          mandatoryResponse,
          responseDeadline: responseDeadline || undefined,
        },
      };

      if (hasPoll) {
        announcement.poll = {
          question: pollQuestion,
          options: pollOptions
            .filter(opt => opt.trim())
            .map((text, index) => ({
              id: `opt_${index}`,
              text: text.trim(),
              votes: [],
            })),
          multipleChoice,
        };
      }

      if (hasForm) {
        announcement.form = {
          fields: formFields.map(field => ({
            ...field,
            options: field.type === 'radio' ? field.options || [] : undefined,
          })),
          responses: [],
        };
      }

      await createAnnouncement(announcement);

      Alert.alert('Success', 'Announcement sent successfully', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      console.error('Error creating announcement:', error);
      Alert.alert('Error', 'Failed to send announcement');
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: t.announcements.createAnnouncement, headerShown: true }} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={styles.label}>
            {t.todos.subject} <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={styles.input}
            value={subject}
            onChangeText={setSubject}
            placeholder={t.todos.subject}
            placeholderTextColor={Colors.textSecondary}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>
            {t.todos.priority} <Text style={styles.required}>*</Text>
          </Text>
          <View style={styles.priorityButtons}>
            {(['normal', 'important', 'urgent'] as const).map(p => (
              <TouchableOpacity
                key={p}
                style={[styles.priorityButton, priority === p && styles.priorityButtonActive]}
                onPress={() => setPriority(p)}
              >
                <Text
                  style={[
                    styles.priorityButtonText,
                    priority === p && styles.priorityButtonTextActive,
                  ]}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>
            {t.common.description} <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={message}
            onChangeText={setMessage}
            placeholder={t.common.description}
            placeholderTextColor={Colors.textSecondary}
            multiline
            numberOfLines={6}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>{t.announcements.sendTo}</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={recipientType}
              onValueChange={value => setRecipientType(value as RecipientType)}
              style={styles.picker}
            >
              <Picker.Item label={t.announcements.allUsers} value="all" />
              <Picker.Item label="Specific Projects" value="project" />
              <Picker.Item label="Specific Users" value="user" />
              <Picker.Item label={t.announcements.specificGroups} value="group" />
            </Picker>
          </View>
        </View>

        {recipientType === 'project' && (
          <View style={styles.section}>
            <Text style={styles.label}>{t.project.selectProject}</Text>
            {availableProjects.length === 0 ? (
              <Text style={styles.noProjectsText}>No projects available</Text>
            ) : (
              <View style={styles.projectsList}>
                {availableProjects.map(project => (
                  <TouchableOpacity
                    key={project.id}
                    style={[
                      styles.projectChip,
                      selectedProjects.includes(project.id) && styles.projectChipSelected,
                    ]}
                    onPress={() => {
                      if (selectedProjects.includes(project.id)) {
                        setSelectedProjects(selectedProjects.filter(id => id !== project.id));
                      } else {
                        setSelectedProjects([...selectedProjects, project.id]);
                      }
                    }}
                  >
                    <Text
                      style={[
                        styles.projectChipText,
                        selectedProjects.includes(project.id) && styles.projectChipTextSelected,
                      ]}
                    >
                      {project.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        )}

        {recipientType === 'group' && (
          <View style={styles.section}>
            <Text style={styles.label}>{t.announcements.selectGroups}</Text>
            {groups.length === 0 ? (
              <Text style={styles.noProjectsText}>No groups available. Create groups in Settings.</Text>
            ) : (
              <View style={styles.projectsList}>
                {groups.map(group => (
                  <TouchableOpacity
                    key={group.id}
                    style={[
                      styles.projectChip,
                      selectedGroups.includes(group.id) && styles.projectChipSelected,
                    ]}
                    onPress={() => {
                      if (selectedGroups.includes(group.id)) {
                        setSelectedGroups(selectedGroups.filter(id => id !== group.id));
                      } else {
                        setSelectedGroups([...selectedGroups, group.id]);
                      }
                    }}
                  >
                    <Text
                      style={[
                        styles.projectChipText,
                        selectedGroups.includes(group.id) && styles.projectChipTextSelected,
                      ]}
                    >
                      {group.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>{t.todos.responses}</Text>
            <Switch
              value={acceptResponses}
              onValueChange={setAcceptResponses}
              trackColor={{ false: Colors.outline, true: Colors.primary }}
            />
          </View>
        </View>

        {acceptResponses && (
          <>
            <View style={styles.section}>
              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>{t.common.required}</Text>
                <Switch
                  value={mandatoryResponse}
                  onValueChange={setMandatoryResponse}
                  trackColor={{ false: Colors.outline, true: Colors.primary }}
                />
              </View>
            </View>

            {mandatoryResponse && (
              <View style={styles.section}>
                <DatePicker
                  label={t.common.dueDate}
                  value={responseDeadline}
                  onChange={setResponseDeadline}
                  placeholder={t.common.date}
                />
              </View>
            )}
          </>
        )}

        <View style={styles.divider} />

        <View style={styles.section}>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Add Poll</Text>
            <Switch
              value={hasPoll}
              onValueChange={value => {
                setHasPoll(value);
                if (!value) {
                  setPollQuestion('');
                  setPollOptions(['', '']);
                  setMultipleChoice(false);
                }
              }}
              trackColor={{ false: Colors.outline, true: Colors.primary }}
            />
          </View>
        </View>

        {hasPoll && (
          <View style={styles.pollSection}>
            <Text style={styles.label}>{t.common.title}</Text>
            <TextInput
              style={styles.input}
              value={pollQuestion}
              onChangeText={setPollQuestion}
              placeholder={t.common.title}
              placeholderTextColor={Colors.textSecondary}
            />

            <Text style={[styles.label, { marginTop: Spacing.md }]}>{t.common.select}</Text>
            {pollOptions.map((option, index) => (
              <View key={index} style={styles.pollOptionRow}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  value={option}
                  onChangeText={text => handleUpdatePollOption(index, text)}
                  placeholder={`Option ${index + 1}`}
                  placeholderTextColor={Colors.textSecondary}
                />
                {pollOptions.length > 2 && (
                  <TouchableOpacity
                    onPress={() => handleRemovePollOption(index)}
                    style={styles.removeButton}
                  >
                    <Trash2 size={20} color={Colors.danger} />
                  </TouchableOpacity>
                )}
              </View>
            ))}

            <Button
              title={t.common.add}
              onPress={handleAddPollOption}
              variant="outline"
              icon={<Plus size={20} color={Colors.primary} />}
            />

            <View style={[styles.switchRow, { marginTop: Spacing.md }]}>
              <Text style={styles.switchLabel}>Allow Multiple Choices</Text>
              <Switch
                value={multipleChoice}
                onValueChange={setMultipleChoice}
                trackColor={{ false: Colors.outline, true: Colors.primary }}
              />
            </View>
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.section}>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Add Form</Text>
            <Switch
              value={hasForm}
              onValueChange={value => {
                setHasForm(value);
                if (!value) {
                  setFormFields([]);
                }
              }}
              trackColor={{ false: Colors.outline, true: Colors.primary }}
            />
          </View>
        </View>

        {hasForm && (
          <View style={styles.formSection}>
            {formFields.map((field, index) => (
              <View key={field.id} style={styles.formFieldCard}>
                <View style={styles.formFieldHeader}>
                  <Text style={styles.formFieldTitle}>Field {index + 1}</Text>
                  <TouchableOpacity
                    onPress={() => handleRemoveFormField(index)}
                    style={styles.removeButton}
                  >
                    <X size={20} color={Colors.danger} />
                  </TouchableOpacity>
                </View>

                <Text style={styles.label}>{t.common.title}</Text>
                <TextInput
                  style={styles.input}
                  value={field.label}
                  onChangeText={text => handleUpdateFormField(index, { label: text })}
                  placeholder={t.common.title}
                  placeholderTextColor={Colors.textSecondary}
                />

                <Text style={[styles.label, { marginTop: Spacing.sm }]}>{t.resources.type}</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={field.type}
                    onValueChange={value =>
                      handleUpdateFormField(index, { type: value as any })
                    }
                    style={styles.picker}
                  >
                    <Picker.Item label="Text" value="text" />
                    <Picker.Item label="Textarea" value="textarea" />
                    <Picker.Item label="Checkbox" value="checkbox" />
                    <Picker.Item label="Radio" value="radio" />
                  </Picker>
                </View>

                {field.type === 'radio' && (
                  <>
                    <Text style={[styles.label, { marginTop: Spacing.sm }]}>{t.common.select}</Text>
                    <TextInput
                      style={styles.input}
                      value={(field.options || []).join(', ')}
                      onChangeText={text =>
                        handleUpdateFormField(index, {
                          options: text.split(',').map(s => s.trim()),
                        })
                      }
                      placeholder="Option 1, Option 2, Option 3"
                      placeholderTextColor={Colors.textSecondary}
                    />
                  </>
                )}

                <View style={[styles.switchRow, { marginTop: Spacing.sm }]}>
                  <Text style={styles.switchLabel}>{t.common.required}</Text>
                  <Switch
                    value={field.required}
                    onValueChange={value => handleUpdateFormField(index, { required: value })}
                    trackColor={{ false: Colors.outline, true: Colors.primary }}
                  />
                </View>
              </View>
            ))}

            <Button
              title={t.common.add}
              onPress={handleAddFormField}
              variant="outline"
              icon={<Plus size={20} color={Colors.primary} />}
            />
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.section}>
          <Text style={styles.label}>{t.common.attachments}</Text>
          <Text style={styles.helperText}>
            {t.common.attachments}
          </Text>
          
          {attachments.map((attachment, index) => (
            <View key={attachment.id} style={styles.attachmentItem}>
              <View style={styles.attachmentInfo}>
                <Text style={styles.attachmentName} numberOfLines={1}>
                  {attachment.name}
                </Text>
                <Text style={styles.attachmentSize}>
                  {(attachment.size / 1024).toFixed(2)} KB
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setAttachments(attachments.filter((_, i) => i !== index))}
                style={styles.removeButton}
              >
                <X size={20} color={Colors.danger} />
              </TouchableOpacity>
            </View>
          ))}

          <Button
            title={t.announcements.attachment}
            onPress={async () => {
              try {
                const result = await DocumentPicker.getDocumentAsync({
                  type: '*/*',
                  copyToCacheDirectory: true,
                });

                if (!result.canceled && result.assets[0]) {
                  const file = result.assets[0];
                  const newAttachment = {
                    id: `att_${Date.now()}`,
                    name: file.name,
                    size: file.size || 0,
                    uri: file.uri,
                    mimeType: file.mimeType || 'application/octet-stream',
                  };
                  setAttachments([...attachments, newAttachment]);
                }
              } catch (error) {
                console.error('Error picking document:', error);
                Alert.alert('Error', 'Failed to attach file');
              }
            }}
            variant="outline"
            icon={<Plus size={20} color={Colors.primary} />}
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={t.announcements.publish}
          onPress={handleSend}
          icon={<Send size={20} color={Colors.surface} />}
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
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  required: {
    color: Colors.danger,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  priorityButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.outline,
    backgroundColor: Colors.surface,
    alignItems: 'center',
  },
  priorityButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  priorityButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  priorityButtonTextActive: {
    color: Colors.surface,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  projectsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  projectChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.outline,
    backgroundColor: Colors.surface,
  },
  projectChipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  projectChipText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  projectChipTextSelected: {
    color: Colors.surface,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchLabel: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  dateButton: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    padding: Spacing.md,
  },
  dateButtonText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.outline,
    marginVertical: Spacing.lg,
  },
  pollSection: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  pollOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  removeButton: {
    padding: Spacing.xs,
  },
  formSection: {
    gap: Spacing.md,
  },
  formFieldCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  formFieldHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  formFieldTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  helperText: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    lineHeight: 18,
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  attachmentInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  attachmentName: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  attachmentSize: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  footer: {
    padding: Spacing.md,
    paddingBottom: Platform.select({
      ios: 34,
      android: Spacing.xl + 20,
      default: Spacing.md,
    }),
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  accessDeniedText: {
    fontSize: 18,
    color: Colors.danger,
    fontWeight: '600' as const,
    textAlign: 'center',
  },
  noProjectsText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontStyle: 'italic' as const,
    textAlign: 'center',
    paddingVertical: Spacing.md,
  },
});

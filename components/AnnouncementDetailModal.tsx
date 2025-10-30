import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Platform,
  TextInput,
  Alert,
} from 'react-native';
import { X, AlertCircle, Clock, CheckCircle2, FileText, BarChart3, Send } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useAnnouncements } from '@/contexts/AnnouncementContext';
import ColorsImport from '@/constants/colors';
import Spacing from '@/constants/spacing';
import { Announcement } from '@/types';
import { format } from 'date-fns';

const Colors = {
  ...ColorsImport,
  text: ColorsImport.textPrimary,
  border: ColorsImport.outline,
};

type Props = {
  announcement: Announcement | null;
  visible: boolean;
  onClose: () => void;
};

export default function AnnouncementDetailModal({ announcement, visible, onClose }: Props) {
  const { user } = useAuth();
  const { markAsRead, submitPollVote, submitFormResponse } = useAnnouncements();
  const [formData, setFormData] = useState<Record<string, any>>({});
  const readTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hasMarkedRead, setHasMarkedRead] = useState(false);

  useEffect(() => {
    if (visible && announcement && user && !hasMarkedRead) {
      const isRead = announcement.readReceipts.some(r => r.userId === user.id);
      if (!isRead) {
        readTimerRef.current = setTimeout(() => {
          markAsRead(announcement.id, user.id);
          setHasMarkedRead(true);
        }, 5000);
      }
    }

    return () => {
      if (readTimerRef.current) {
        clearTimeout(readTimerRef.current);
        readTimerRef.current = null;
      }
    };
  }, [visible, announcement, user, markAsRead, hasMarkedRead]);

  useEffect(() => {
    if (!visible) {
      setFormData({});
      setHasMarkedRead(false);
    }
  }, [visible]);

  if (!announcement || !user) return null;

  const priorityConfig = {
    urgent: { color: '#DC2626', icon: AlertCircle, label: 'Urgent' },
    important: { color: '#F59E0B', icon: Clock, label: 'Important' },
    normal: { color: Colors.primary, icon: CheckCircle2, label: 'Normal' },
  };

  const { color, icon: PriorityIcon, label } = priorityConfig[announcement.priority];

  const hasVoted = announcement.poll
    ? announcement.poll.options.some(opt => opt.votes.includes(user.id))
    : false;

  const hasResponded = announcement.form
    ? announcement.form.responses.some(r => r.userId === user.id)
    : false;

  const handlePollVote = async (optionId: string) => {
    try {
      await submitPollVote(announcement.id, optionId, user.id);
      Alert.alert('Success', 'Your vote has been recorded');
    } catch {
      Alert.alert('Error', 'Failed to submit vote');
    }
  };

  const handleFormSubmit = async () => {
    if (!announcement.form) return;

    const requiredFields = announcement.form.fields.filter(f => f.required);
    const missingFields = requiredFields.filter(f => !formData[f.id]);

    if (missingFields.length > 0) {
      Alert.alert('Required Fields', 'Please fill out all required fields');
      return;
    }

    try {
      await submitFormResponse(announcement.id, user.id, user.name, formData);
      Alert.alert('Success', 'Your response has been submitted');
      setFormData({});
    } catch {
      Alert.alert('Error', 'Failed to submit response');
    }
  };

  const handleClose = () => {
    if (readTimerRef.current) {
      clearTimeout(readTimerRef.current);
      readTimerRef.current = null;
    }
    onClose();
  };

  const renderPollResults = () => {
    if (!announcement.poll) return null;

    const totalVotes = announcement.poll.options.reduce((sum, opt) => sum + opt.votes.length, 0);

    return (
      <View style={styles.pollContainer}>
        <View style={styles.sectionHeader}>
          <BarChart3 size={20} color={Colors.primary} />
          <Text style={styles.sectionTitle}>{announcement.poll.question}</Text>
        </View>

        {announcement.poll.options.map(option => {
          const percentage = totalVotes > 0 ? (option.votes.length / totalVotes) * 100 : 0;
          const hasUserVoted = option.votes.includes(user.id);

          return (
            <TouchableOpacity
              key={option.id}
              style={[styles.pollOption, hasUserVoted && styles.pollOptionVoted]}
              onPress={() => !hasVoted && handlePollVote(option.id)}
              disabled={hasVoted}
            >
              <View style={styles.pollOptionHeader}>
                <Text style={[styles.pollOptionText, hasUserVoted && styles.pollOptionTextVoted]}>
                  {option.text}
                </Text>
                {hasVoted && (
                  <Text style={styles.pollPercentage}>{percentage.toFixed(0)}%</Text>
                )}
              </View>
              {hasVoted && (
                <View style={styles.pollProgressBar}>
                  <View style={[styles.pollProgress, { width: `${percentage}%` }]} />
                </View>
              )}
              {hasVoted && (
                <Text style={styles.pollVotes}>{option.votes.length} votes</Text>
              )}
            </TouchableOpacity>
          );
        })}

        {hasVoted && (
          <Text style={styles.pollTotal}>Total votes: {totalVotes}</Text>
        )}
      </View>
    );
  };

  const renderForm = () => {
    if (!announcement.form) return null;

    if (hasResponded) {
      return (
        <View style={styles.formContainer}>
          <View style={styles.sectionHeader}>
            <CheckCircle2 size={20} color={Colors.success} />
            <Text style={styles.sectionTitle}>Response Submitted</Text>
          </View>
          <Text style={styles.responseSubmittedText}>
            You have already submitted your response to this form.
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.formContainer}>
        <View style={styles.sectionHeader}>
          <FileText size={20} color={Colors.primary} />
          <Text style={styles.sectionTitle}>Form Response Required</Text>
        </View>

        {announcement.form.fields.map(field => (
          <View key={field.id} style={styles.formField}>
            <Text style={styles.formLabel}>
              {field.label}
              {field.required && <Text style={styles.required}> *</Text>}
            </Text>

            {field.type === 'text' && (
              <TextInput
                style={styles.textInput}
                value={formData[field.id] || ''}
                onChangeText={text => setFormData({ ...formData, [field.id]: text })}
                placeholder="Enter your response"
                placeholderTextColor={Colors.textSecondary}
              />
            )}

            {field.type === 'textarea' && (
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={formData[field.id] || ''}
                onChangeText={text => setFormData({ ...formData, [field.id]: text })}
                placeholder="Enter your response"
                placeholderTextColor={Colors.textSecondary}
                multiline
                numberOfLines={4}
              />
            )}

            {field.type === 'checkbox' && (
              <TouchableOpacity
                style={styles.checkboxContainer}
                onPress={() => setFormData({ ...formData, [field.id]: !formData[field.id] })}
              >
                <View style={[styles.checkbox, formData[field.id] && styles.checkboxChecked]}>
                  {formData[field.id] && <CheckCircle2 size={16} color="#FFFFFF" />}
                </View>
                <Text style={styles.checkboxLabel}>I agree</Text>
              </TouchableOpacity>
            )}

            {field.type === 'radio' && field.options && (
              <View style={styles.radioGroup}>
                {field.options.map(option => (
                  <TouchableOpacity
                    key={option}
                    style={styles.radioContainer}
                    onPress={() => setFormData({ ...formData, [field.id]: option })}
                  >
                    <View style={styles.radio}>
                      {formData[field.id] === option && <View style={styles.radioSelected} />}
                    </View>
                    <Text style={styles.radioLabel}>{option}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        ))}

        <TouchableOpacity style={styles.submitButton} onPress={handleFormSubmit}>
          <Send size={20} color="#FFFFFF" />
          <Text style={styles.submitButtonText}>Submit Response</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Announcement</Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <X size={24} color={Colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.priorityBanner, { backgroundColor: color + '15' }]}>
            <PriorityIcon size={20} color={color} />
            <Text style={[styles.priorityLabel, { color }]}>{label} Priority</Text>
          </View>

          <Text style={styles.subject}>{announcement.subject}</Text>

          <View style={styles.metadata}>
            <Text style={styles.metadataText}>
              From: {announcement.createdByName} ({announcement.createdByCompany})
            </Text>
            <Text style={styles.metadataText}>
              {format(new Date(announcement.createdAt), 'PPP p')}
            </Text>
            {announcement.projectIds.length > 0 && (
              <Text style={styles.metadataText}>
                Projects: {announcement.projectIds.join(', ')}
              </Text>
            )}
          </View>

          <View style={styles.messageContainer}>
            <Text style={styles.message}>{announcement.message}</Text>
          </View>

          {announcement.poll && renderPollResults()}
          {announcement.form && renderForm()}

          {announcement.responseSettings.mandatoryResponse &&
            announcement.responseSettings.responseDeadline && (
              <View style={styles.deadlineContainer}>
                <AlertCircle size={16} color={Colors.warning} />
                <Text style={styles.deadlineText}>
                  Response required by:{' '}
                  {format(new Date(announcement.responseSettings.responseDeadline), 'PPP')}
                </Text>
              </View>
            )}

          <View style={styles.footer}>
            <Text style={styles.footerTitle}>Announcement Details</Text>
            <View style={styles.footerRow}>
              <Text style={styles.footerLabel}>Read by:</Text>
              <Text style={styles.footerValue}>
                {announcement.readReceipts.length} users
              </Text>
            </View>
            {announcement.modifiedAt && (
              <View style={styles.footerRow}>
                <Text style={styles.footerLabel}>Last modified:</Text>
                <Text style={styles.footerValue}>
                  {format(new Date(announcement.modifiedAt), 'PPP')}
                </Text>
              </View>
            )}
          </View>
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
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    ...Platform.select({
      ios: {
        paddingTop: 50,
      },
      android: {
        paddingTop: Spacing.md,
      },
    }),
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  closeButton: {
    padding: Spacing.xs,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  priorityBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: 12,
    marginBottom: Spacing.md,
  },
  priorityLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
  },
  subject: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: Spacing.md,
    lineHeight: 32,
  },
  metadata: {
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  metadataText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  messageContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  message: {
    fontSize: 16,
    color: Colors.text,
    lineHeight: 24,
  },
  pollContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  pollOption: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pollOptionVoted: {
    backgroundColor: '#F0F9FF',
    borderColor: Colors.primary,
  },
  pollOptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  pollOptionText: {
    fontSize: 16,
    color: Colors.text,
    flex: 1,
  },
  pollOptionTextVoted: {
    fontWeight: '600' as const,
  },
  pollPercentage: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.primary,
  },
  pollProgressBar: {
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: Spacing.xs,
  },
  pollProgress: {
    height: '100%',
    backgroundColor: Colors.primary,
  },
  pollVotes: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  pollTotal: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  responseSubmittedText: {
    fontSize: 16,
    color: Colors.success,
    textAlign: 'center',
    paddingVertical: Spacing.md,
  },
  formField: {
    marginBottom: Spacing.md,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  required: {
    color: Colors.danger,
  },
  textInput: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: 16,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkboxLabel: {
    fontSize: 16,
    color: Colors.text,
  },
  radioGroup: {
    gap: Spacing.sm,
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  radioLabel: {
    fontSize: 16,
    color: Colors.text,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  deadlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  deadlineText: {
    fontSize: 14,
    color: '#92400E',
    flex: 1,
  },
  footer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  footerTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
  },
  footerLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  footerValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500' as const,
  },
});

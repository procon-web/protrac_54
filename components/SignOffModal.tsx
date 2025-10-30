import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useState } from 'react';
import { CheckCircle, XCircle, FileText, Camera, X, AlertCircle } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import { CompletionNotice, SignOff, SubstantialCompletion } from '@/types';

type Props = {
  visible: boolean;
  onClose: () => void;
  completionNotices: CompletionNotice[];
  signOffs: SignOff[];
  substantialCompletion?: SubstantialCompletion;
  onSubmitNotice?: (notice: Omit<CompletionNotice, 'id'>) => void;
  onSignOff?: (signOff: Omit<SignOff, 'id' | 'signedAt'>) => void;
  userRole?: 'contractor' | 'pm' | 'client';
  userName?: string;
  userCompany?: string;
};

export default function SignOffModal({
  visible,
  onClose,
  completionNotices,
  signOffs,
  substantialCompletion,
  onSubmitNotice,
  onSignOff,
  userRole,
  userName,
  userCompany,
}: Props) {
  const [showNoticeForm, setShowNoticeForm] = useState(false);
  const [showSignOffForm, setShowSignOffForm] = useState(false);
  const [noticeType, setNoticeType] = useState<CompletionNotice['noticeType']>('request_inspection');
  const [notes, setNotes] = useState('');
  const [signOffStatus, setSignOffStatus] = useState<SignOff['status']>('approved');
  const [signOffComments, setSignOffComments] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);

  const handleAddAttachment = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setAttachments(prev => [...prev, result.assets[0].uri]);
    }
  };

  const handleRemoveAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmitNotice = () => {
    if (!notes.trim()) {
      Alert.alert('Error', 'Please provide notes for the completion notice');
      return;
    }

    if (onSubmitNotice) {
      const notice: Omit<CompletionNotice, 'id'> = {
        noticeType,
        submittedBy: userName || 'Unknown',
        submittedByName: userName || 'Unknown',
        submittedByCompany: userCompany || 'Unknown',
        submittedAt: new Date().toISOString(),
        notes,
        attachments: attachments.length > 0 ? attachments : undefined,
      };

      onSubmitNotice(notice);
      Alert.alert('Success', 'Completion notice submitted successfully');
      resetForm();
      setShowNoticeForm(false);
    }
  };

  const handleSubmitSignOff = () => {
    if (!userRole) {
      Alert.alert('Error', 'User role is not defined');
      return;
    }

    if (onSignOff) {
      const signOff: Omit<SignOff, 'id' | 'signedAt'> = {
        role: userRole === 'pm' ? 'pm' : userRole === 'client' ? 'client' : 'contractor',
        userId: userName || 'Unknown',
        userName: userName || 'Unknown',
        userCompany: userCompany || 'Unknown',
        status: signOffStatus,
        comments: signOffComments.trim() || undefined,
        attachments: attachments.length > 0 ? attachments : undefined,
      };

      onSignOff(signOff);
      Alert.alert('Success', 'Sign-off submitted successfully');
      resetForm();
      setShowSignOffForm(false);
    }
  };

  const resetForm = () => {
    setNotes('');
    setSignOffComments('');
    setAttachments([]);
    setNoticeType('request_inspection');
    setSignOffStatus('approved');
  };

  const getNoticeTypeLabel = (type: CompletionNotice['noticeType']) => {
    switch (type) {
      case 'request_inspection':
        return 'Request for Inspection';
      case 'substantial_completion':
        return 'Substantial Completion';
      case 'final_completion':
        return 'Final Completion';
    }
  };

  const getSignOffRoleLabel = (role: SignOff['role']) => {
    switch (role) {
      case 'pm':
        return 'Project Manager';
      case 'client':
        return 'Client';
      case 'contractor':
        return 'Contractor';
    }
  };

  const getSignOffStatusIcon = (status: SignOff['status']) => {
    switch (status) {
      case 'approved':
        return <CheckCircle size={20} color={Colors.success} />;
      case 'rejected':
        return <XCircle size={20} color={Colors.danger} />;
      case 'pending_changes':
        return <AlertCircle size={20} color={Colors.warning} />;
    }
  };

  const getSignOffStatusColor = (status: SignOff['status']) => {
    switch (status) {
      case 'approved':
        return Colors.success;
      case 'rejected':
        return Colors.danger;
      case 'pending_changes':
        return Colors.warning;
    }
  };

  const canSubmitNotice = userRole === 'contractor';
  const canSignOff = userRole === 'pm' || userRole === 'client';

  const pmSignOff = signOffs.find(s => s.role === 'pm');
  const clientSignOff = signOffs.find(s => s.role === 'client');

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.title}>Completion & Sign-Offs</Text>
            {substantialCompletion && (
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor:
                      substantialCompletion.status === 'completed'
                        ? `${Colors.success}20`
                        : substantialCompletion.status === 'pending_approval'
                        ? `${Colors.warning}20`
                        : `${Colors.textSecondary}20`,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusBadgeText,
                    {
                      color:
                        substantialCompletion.status === 'completed'
                          ? Colors.success
                          : substantialCompletion.status === 'pending_approval'
                          ? Colors.warning
                          : Colors.textSecondary,
                    },
                  ]}
                >
                  {substantialCompletion.status.replace('_', ' ').toUpperCase()}
                </Text>
              </View>
            )}
          </View>
          <Pressable onPress={onClose} testID="close-signoff">
            <X size={24} color={Colors.textPrimary} />
          </Pressable>
        </View>

        <ScrollView style={styles.content}>
          {substantialCompletion && substantialCompletion.certificateNumber && (
            <Card style={styles.section}>
              <Text style={styles.sectionTitle}>Certificate Information</Text>
              <Text style={styles.certificateNumber}>
                Certificate #{' '}{substantialCompletion.certificateNumber}
              </Text>
              {substantialCompletion.completedAt && (
                <Text style={styles.completionDate}>
                  Completed: {new Date(substantialCompletion.completedAt).toLocaleDateString()}
                </Text>
              )}
              {substantialCompletion.notes && (
                <Text style={styles.sectionNotes}>{substantialCompletion.notes}</Text>
              )}
            </Card>
          )}

          <Card style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Completion Notices</Text>
              {canSubmitNotice && !showNoticeForm && (
                <Pressable
                  style={styles.addButton}
                  onPress={() => setShowNoticeForm(true)}
                >
                  <Text style={styles.addButtonText}>+ Submit Notice</Text>
                </Pressable>
              )}
            </View>

            {showNoticeForm && (
              <View style={styles.form}>
                <Text style={styles.formLabel}>Notice Type</Text>
                <View style={styles.radioGroup}>
                  {(['request_inspection', 'substantial_completion', 'final_completion'] as const).map(type => (
                    <Pressable
                      key={type}
                      style={[
                        styles.radioButton,
                        noticeType === type && styles.radioButtonActive,
                      ]}
                      onPress={() => setNoticeType(type)}
                    >
                      <Text
                        style={[
                          styles.radioButtonText,
                          noticeType === type && styles.radioButtonTextActive,
                        ]}
                      >
                        {getNoticeTypeLabel(type)}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.formLabel}>Notes</Text>
                <TextInput
                  style={styles.textArea}
                  placeholder="Provide details about the completion status..."
                  placeholderTextColor={Colors.textSecondary}
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                  numberOfLines={4}
                />

                <Text style={styles.formLabel}>Attachments (Optional)</Text>
                <Pressable style={styles.attachmentButton} onPress={handleAddAttachment}>
                  <Camera size={20} color={Colors.primary} />
                  <Text style={styles.attachmentButtonText}>Add Attachment</Text>
                </Pressable>

                {attachments.length > 0 && (
                  <View style={styles.attachmentGrid}>
                    {attachments.map((uri, index) => (
                      <View key={index} style={styles.attachmentContainer}>
                        <Image source={{ uri }} style={styles.attachmentThumb} />
                        <Pressable
                          style={styles.attachmentRemove}
                          onPress={() => handleRemoveAttachment(index)}
                        >
                          <X size={16} color={Colors.surface} />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}

                <View style={styles.formButtons}>
                  <View style={styles.formButton}>
                    <Button
                      title="Cancel"
                      onPress={() => {
                        resetForm();
                        setShowNoticeForm(false);
                      }}
                      variant="outline"
                      fullWidth
                    />
                  </View>
                  <View style={styles.formButton}>
                    <Button
                      title="Submit Notice"
                      onPress={handleSubmitNotice}
                      fullWidth
                    />
                  </View>
                </View>
              </View>
            )}

            {completionNotices.length > 0 ? (
              completionNotices.map((notice) => (
                <View key={notice.id} style={styles.noticeCard}>
                  <View style={styles.noticeHeader}>
                    <FileText size={20} color={Colors.primary} />
                    <View style={styles.noticeHeaderContent}>
                      <Text style={styles.noticeType}>
                        {getNoticeTypeLabel(notice.noticeType)}
                      </Text>
                      <Text style={styles.noticeInfo}>
                        By {notice.submittedByName} ({notice.submittedByCompany})
                      </Text>
                      <Text style={styles.noticeDate}>
                        {new Date(notice.submittedAt).toLocaleString()}
                      </Text>
                    </View>
                  </View>
                  {notice.notes && <Text style={styles.noticeNotes}>{notice.notes}</Text>}
                  {notice.attachments && notice.attachments.length > 0 && (
                    <View style={styles.attachmentGrid}>
                      {notice.attachments.map((uri, index) => (
                        <Image
                          key={index}
                          source={{ uri }}
                          style={styles.attachmentThumb}
                        />
                      ))}
                    </View>
                  )}
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>No completion notices submitted yet</Text>
            )}
          </Card>

          <Card style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Sign-Offs</Text>
              {canSignOff && !showSignOffForm && (
                <Pressable
                  style={styles.addButton}
                  onPress={() => setShowSignOffForm(true)}
                >
                  <Text style={styles.addButtonText}>+ Add Sign-Off</Text>
                </Pressable>
              )}
            </View>

            {showSignOffForm && (
              <View style={styles.form}>
                <Text style={styles.formLabel}>Decision</Text>
                <View style={styles.radioGroup}>
                  {(['approved', 'rejected', 'pending_changes'] as const).map(status => (
                    <Pressable
                      key={status}
                      style={[
                        styles.radioButton,
                        signOffStatus === status && styles.radioButtonActive,
                      ]}
                      onPress={() => setSignOffStatus(status)}
                    >
                      {getSignOffStatusIcon(status)}
                      <Text
                        style={[
                          styles.radioButtonText,
                          signOffStatus === status && styles.radioButtonTextActive,
                        ]}
                      >
                        {status === 'approved'
                          ? 'Approve'
                          : status === 'rejected'
                          ? 'Reject'
                          : 'Request Changes'}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.formLabel}>Comments</Text>
                <TextInput
                  style={styles.textArea}
                  placeholder="Add comments about your decision..."
                  placeholderTextColor={Colors.textSecondary}
                  value={signOffComments}
                  onChangeText={setSignOffComments}
                  multiline
                  numberOfLines={4}
                />

                <Text style={styles.formLabel}>Attachments (Optional)</Text>
                <Pressable style={styles.attachmentButton} onPress={handleAddAttachment}>
                  <Camera size={20} color={Colors.primary} />
                  <Text style={styles.attachmentButtonText}>Add Attachment</Text>
                </Pressable>

                {attachments.length > 0 && (
                  <View style={styles.attachmentGrid}>
                    {attachments.map((uri, index) => (
                      <View key={index} style={styles.attachmentContainer}>
                        <Image source={{ uri }} style={styles.attachmentThumb} />
                        <Pressable
                          style={styles.attachmentRemove}
                          onPress={() => handleRemoveAttachment(index)}
                        >
                          <X size={16} color={Colors.surface} />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}

                <View style={styles.formButtons}>
                  <View style={styles.formButton}>
                    <Button
                      title="Cancel"
                      onPress={() => {
                        resetForm();
                        setShowSignOffForm(false);
                      }}
                      variant="outline"
                      fullWidth
                    />
                  </View>
                  <View style={styles.formButton}>
                    <Button
                      title="Submit Sign-Off"
                      onPress={handleSubmitSignOff}
                      fullWidth
                    />
                  </View>
                </View>
              </View>
            )}

            <View style={styles.signOffsList}>
              {pmSignOff && (
                <View style={styles.signOffCard}>
                  <View style={styles.signOffHeader}>
                    {getSignOffStatusIcon(pmSignOff.status)}
                    <View style={styles.signOffHeaderContent}>
                      <Text style={styles.signOffRole}>
                        {getSignOffRoleLabel(pmSignOff.role)} Sign-Off
                      </Text>
                      <Text style={styles.signOffInfo}>
                        {pmSignOff.userName} ({pmSignOff.userCompany})
                      </Text>
                      <Text style={styles.signOffDate}>
                        {new Date(pmSignOff.signedAt).toLocaleString()}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.signOffStatusBadge,
                        { backgroundColor: `${getSignOffStatusColor(pmSignOff.status)}20` },
                      ]}
                    >
                      <Text
                        style={[
                          styles.signOffStatusText,
                          { color: getSignOffStatusColor(pmSignOff.status) },
                        ]}
                      >
                        {pmSignOff.status.replace('_', ' ').toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  {pmSignOff.comments && (
                    <Text style={styles.signOffComments}>{pmSignOff.comments}</Text>
                  )}
                </View>
              )}

              {clientSignOff && (
                <View style={styles.signOffCard}>
                  <View style={styles.signOffHeader}>
                    {getSignOffStatusIcon(clientSignOff.status)}
                    <View style={styles.signOffHeaderContent}>
                      <Text style={styles.signOffRole}>
                        {getSignOffRoleLabel(clientSignOff.role)} Sign-Off
                      </Text>
                      <Text style={styles.signOffInfo}>
                        {clientSignOff.userName} ({clientSignOff.userCompany})
                      </Text>
                      <Text style={styles.signOffDate}>
                        {new Date(clientSignOff.signedAt).toLocaleString()}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.signOffStatusBadge,
                        { backgroundColor: `${getSignOffStatusColor(clientSignOff.status)}20` },
                      ]}
                    >
                      <Text
                        style={[
                          styles.signOffStatusText,
                          { color: getSignOffStatusColor(clientSignOff.status) },
                        ]}
                      >
                        {clientSignOff.status.replace('_', ' ').toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  {clientSignOff.comments && (
                    <Text style={styles.signOffComments}>{clientSignOff.comments}</Text>
                  )}
                </View>
              )}

              {!pmSignOff && !clientSignOff && (
                <Text style={styles.emptyText}>No sign-offs submitted yet</Text>
              )}
            </View>
          </Card>
        </ScrollView>

        <View style={styles.footer}>
          <Button title="Close" onPress={onClose} fullWidth />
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
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '600' as const,
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  addButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: Colors.primary,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.surface,
  },
  certificateNumber: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  completionDate: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  sectionNotes: {
    fontSize: 14,
    color: Colors.textPrimary,
    fontStyle: 'italic' as const,
  },
  form: {
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    backgroundColor: Colors.muted,
    marginBottom: Spacing.md,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  radioGroup: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderWidth: 2,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
  },
  radioButtonActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  radioButtonText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.textSecondary,
  },
  radioButtonTextActive: {
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  textArea: {
    height: 100,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
    textAlignVertical: 'top',
    marginBottom: Spacing.md,
  },
  attachmentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.md,
  },
  attachmentButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  attachmentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  attachmentContainer: {
    position: 'relative',
  },
  attachmentThumb: {
    width: 80,
    height: 80,
    borderRadius: radius.sm,
    backgroundColor: Colors.muted,
  },
  attachmentRemove: {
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
  formButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  formButton: {
    flex: 1,
  },
  noticeCard: {
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.md,
  },
  noticeHeader: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  noticeHeaderContent: {
    flex: 1,
  },
  noticeType: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  noticeInfo: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  noticeDate: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  noticeNotes: {
    fontSize: 14,
    color: Colors.textPrimary,
    marginTop: Spacing.sm,
  },
  signOffsList: {
    gap: Spacing.md,
  },
  signOffCard: {
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
  },
  signOffHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  signOffHeaderContent: {
    flex: 1,
  },
  signOffRole: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  signOffInfo: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  signOffDate: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  signOffStatusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
  },
  signOffStatusText: {
    fontSize: 11,
    fontWeight: '600' as const,
  },
  signOffComments: {
    fontSize: 14,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
    fontStyle: 'italic' as const,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontStyle: 'italic' as const,
    textAlign: 'center',
    padding: Spacing.lg,
  },
  footer: {
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
});

import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Plus, X, Trash2, Edit2, Check } from 'lucide-react-native';
import { Picker } from '@react-native-picker/picker';
import { useState, useMemo } from 'react';
import { CustomGroup, GroupMember } from '@/types';
import { useGroups } from '@/contexts/GroupContext';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { MOCK_USER, MOCK_COMPANIES } from '@/utils/mockData';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import Button from './Button';

type Props = {
  visible: boolean;
  onClose: () => void;
};

export default function GroupManagementModal({ visible, onClose }: Props) {
  const { user } = useAuth();
  const { groups, createGroup, updateGroup, deleteGroup } = useGroups();
  const { projects } = useApp();
  
  const [editingGroup, setEditingGroup] = useState<CustomGroup | null>(null);
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<GroupMember[]>([]);
  const [memberType, setMemberType] = useState<'user' | 'project' | 'company'>('user');
  const [memberId, setMemberId] = useState('');

  const users = useMemo(() => [MOCK_USER], []);
  const companies = useMemo(() => MOCK_COMPANIES, []);

  const resetForm = () => {
    setGroupName('');
    setGroupDescription('');
    setSelectedMembers([]);
    setMemberType('user');
    setMemberId('');
    setEditingGroup(null);
  };

  const handleAddGroup = () => {
    resetForm();
    setShowAddEditModal(true);
  };

  const handleEditGroup = (group: CustomGroup) => {
    setEditingGroup(group);
    setGroupName(group.name);
    setGroupDescription(group.description || '');
    setSelectedMembers(group.members);
    setShowAddEditModal(true);
  };

  const handleDeleteGroup = (group: CustomGroup) => {
    Alert.alert(
      'Delete Group',
      `Are you sure you want to delete "${group.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteGroup(group.id);
            Alert.alert('Success', 'Group deleted successfully');
          },
        },
      ]
    );
  };

  const handleAddMember = () => {
    if (!memberId) {
      Alert.alert('Error', 'Please select a member to add');
      return;
    }

    const alreadyAdded = selectedMembers.some(m => m.id === memberId && m.type === memberType);
    if (alreadyAdded) {
      Alert.alert('Error', 'This member is already added');
      return;
    }

    let memberName = '';
    if (memberType === 'user') {
      const user = users.find(u => u.id === memberId);
      memberName = user?.name || '';
    } else if (memberType === 'project') {
      const project = projects.find(p => p.id === memberId);
      memberName = project?.name || '';
    } else if (memberType === 'company') {
      const company = companies.find(c => c.id === memberId);
      memberName = company?.name || '';
    }

    const newMember: GroupMember = {
      type: memberType,
      id: memberId,
      name: memberName,
    };

    setSelectedMembers([...selectedMembers, newMember]);
    setMemberId('');
  };

  const handleRemoveMember = (index: number) => {
    setSelectedMembers(selectedMembers.filter((_, i) => i !== index));
  };

  const handleSaveGroup = async () => {
    if (!groupName.trim()) {
      Alert.alert('Error', 'Please enter a group name');
      return;
    }

    if (selectedMembers.length === 0) {
      Alert.alert('Error', 'Please add at least one member');
      return;
    }

    try {
      if (editingGroup) {
        await updateGroup(editingGroup.id, {
          name: groupName,
          description: groupDescription,
          members: selectedMembers,
          modifiedBy: user?.id,
          modifiedByName: user?.name,
        });
        Alert.alert('Success', 'Group updated successfully');
      } else {
        await createGroup({
          name: groupName,
          description: groupDescription,
          members: selectedMembers,
          createdBy: user?.id || '',
          createdByName: user?.name || '',
        });
        Alert.alert('Success', 'Group created successfully');
      }
      setShowAddEditModal(false);
      resetForm();
    } catch (error) {
      console.error('Error saving group:', error);
      Alert.alert('Error', 'Failed to save group');
    }
  };

  const getAvailableMembers = () => {
    switch (memberType) {
      case 'user':
        return users;
      case 'project':
        return user?.role === 'superuser' 
          ? projects 
          : projects.filter(p => user?.role === 'admin' ? p.clientId === user?.companyId : false);
      case 'company':
        return user?.role === 'superuser' 
          ? companies 
          : companies.filter(c => c.id === user?.companyId);
      default:
        return [];
    }
  };

  const renderMemberTag = (member: GroupMember, index: number, showRemove: boolean = false) => (
    <View key={`${member.type}-${member.id}-${index}`} style={styles.memberTag}>
      <View style={styles.memberTagInfo}>
        <Text style={styles.memberTagType}>{member.type.toUpperCase()}</Text>
        <Text style={styles.memberTagName}>{member.name}</Text>
      </View>
      {showRemove && (
        <TouchableOpacity onPress={() => handleRemoveMember(index)}>
          <X size={16} color={Colors.danger} />
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <>
      <Modal visible={visible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Custom Groups</Text>
              <Pressable onPress={onClose}>
                <X size={24} color={Colors.textPrimary} />
              </Pressable>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <Text style={styles.modalDescription}>
                Create and manage custom groups for announcements and to-dos. Groups can contain users, projects, or companies.
              </Text>

              <Button
                title="Create New Group"
                onPress={handleAddGroup}
                icon={<Plus size={20} color={Colors.surface} />}
                style={styles.createButton}
              />

              {groups.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateText}>
                    No groups created yet. Click &ldquo;Create New Group&rdquo; to get started.
                  </Text>
                </View>
              ) : (
                groups.map((group) => (
                  <View key={group.id} style={styles.groupCard}>
                    <View style={styles.groupHeader}>
                      <View style={styles.groupInfo}>
                        <Text style={styles.groupName}>{group.name}</Text>
                        {group.description && (
                          <Text style={styles.groupDescription}>{group.description}</Text>
                        )}
                        <Text style={styles.groupMeta}>
                          {group.members.length} member(s) • Created by {group.createdByName}
                        </Text>
                      </View>
                      <View style={styles.groupActions}>
                        <TouchableOpacity 
                          onPress={() => handleEditGroup(group)}
                          style={styles.groupActionButton}
                        >
                          <Edit2 size={18} color={Colors.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity 
                          onPress={() => handleDeleteGroup(group)}
                          style={styles.groupActionButton}
                        >
                          <Trash2 size={18} color={Colors.danger} />
                        </TouchableOpacity>
                      </View>
                    </View>
                    <View style={styles.membersList}>
                      {group.members.map((member, index) => renderMemberTag(member, index, false))}
                    </View>
                  </View>
                ))
              )}
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                title="Close"
                onPress={onClose}
                variant="outline"
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showAddEditModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingGroup ? 'Edit Group' : 'Create Group'}
              </Text>
              <Pressable onPress={() => {
                setShowAddEditModal(false);
                resetForm();
              }}>
                <X size={24} color={Colors.textPrimary} />
              </Pressable>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Group Name *</Text>
                <TextInput
                  style={styles.input}
                  value={groupName}
                  onChangeText={setGroupName}
                  placeholder="Enter group name"
                  placeholderTextColor={Colors.textSecondary}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Description (Optional)</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={groupDescription}
                  onChangeText={setGroupDescription}
                  placeholder="Enter group description"
                  placeholderTextColor={Colors.textSecondary}
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.divider} />

              <Text style={styles.sectionTitle}>Members</Text>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Member Type</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={memberType}
                    onValueChange={(value) => {
                      setMemberType(value as 'user' | 'project' | 'company');
                      setMemberId('');
                    }}
                    style={styles.picker}
                  >
                    <Picker.Item label="User" value="user" />
                    <Picker.Item label="Project" value="project" />
                    <Picker.Item label="Company" value="company" />
                  </Picker>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Select {memberType === 'user' ? 'User' : memberType === 'project' ? 'Project' : 'Company'}</Text>
                <View style={styles.addMemberRow}>
                  <View style={[styles.pickerContainer, { flex: 1 }]}>
                    <Picker
                      selectedValue={memberId}
                      onValueChange={setMemberId}
                      style={styles.picker}
                    >
                      <Picker.Item label={`Select ${memberType}`} value="" />
                      {memberType === 'user' && users.map(u => (
                        <Picker.Item key={u.id} label={`${u.name} (${u.companyName})`} value={u.id} />
                      ))}
                      {memberType === 'project' && getAvailableMembers().map((p: any) => (
                        <Picker.Item key={p.id} label={p.name} value={p.id} />
                      ))}
                      {memberType === 'company' && getAvailableMembers().map((c: any) => (
                        <Picker.Item key={c.id} label={c.name} value={c.id} />
                      ))}
                    </Picker>
                  </View>
                  <Button
                    title="Add"
                    onPress={handleAddMember}
                    icon={<Plus size={16} color={Colors.surface} />}
                    style={styles.addButton}
                  />
                </View>
              </View>

              {selectedMembers.length > 0 && (
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Selected Members ({selectedMembers.length})</Text>
                  <View style={styles.membersList}>
                    {selectedMembers.map((member, index) => renderMemberTag(member, index, true))}
                  </View>
                </View>
              )}
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                title="Cancel"
                onPress={() => {
                  setShowAddEditModal(false);
                  resetForm();
                }}
                variant="outline"
                style={{ flex: 1 }}
              />
              <Button
                title={editingGroup ? 'Update' : 'Create'}
                onPress={handleSaveGroup}
                icon={<Check size={20} color={Colors.surface} />}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    width: '100%',
    maxWidth: 700,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  modalBody: {
    padding: Spacing.lg,
    maxHeight: 500,
  },
  modalDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  createButton: {
    marginBottom: Spacing.lg,
  },
  emptyState: {
    padding: Spacing.xl,
    backgroundColor: Colors.muted,
    borderRadius: 8,
    marginVertical: Spacing.md,
  },
  emptyStateText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  groupCard: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  groupInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  groupDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  groupMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  groupActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  groupActionButton: {
    padding: Spacing.xs,
  },
  membersList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  memberTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  memberTagInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  memberTagType: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: Colors.primary,
    backgroundColor: `${Colors.primary}20`,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: 4,
  },
  memberTagName: {
    fontSize: 12,
    color: Colors.textPrimary,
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
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.outline,
    marginVertical: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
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
  addMemberRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  addButton: {
    paddingHorizontal: Spacing.lg,
  },
});

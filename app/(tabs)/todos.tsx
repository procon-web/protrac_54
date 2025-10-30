import { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Modal } from 'react-native';
import { Stack } from 'expo-router';
import { CheckSquare, X, Image as ImageIcon, File, Send } from 'lucide-react-native';
import { Picker } from '@react-native-picker/picker';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import Card from '@/components/Card';
import Button from '@/components/Button';
import DatePicker from '@/components/DatePicker';
import Header from '@/components/Header';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { useGroups } from '@/contexts/GroupContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Todo, TodoPriority, TodoStatus, TodoAttachment, TodoResponse, User as UserType } from '@/types';
import { MOCK_TODOS, MOCK_COMPANIES, MOCK_USER } from '@/utils/mockData';

export default function TodosScreen() {
  const { user } = useAuth();
  const { selectedProject } = useApp();
  const { groups } = useGroups();
  const { t } = useLanguage();
  const [todos, setTodos] = useState<Todo[]>(MOCK_TODOS);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);

  const [newTodo, setNewTodo] = useState({
    title: '',
    notes: '',
    priority: 'medium' as TodoPriority,
    assignedToType: 'user' as 'user' | 'company' | 'group',
    assignedToId: '',
    requiredCompletionDate: '',
    attachments: [] as TodoAttachment[],
  });

  const [responseForm, setResponseForm] = useState({
    message: '',
    attachments: [] as TodoAttachment[],
    newStatus: '' as TodoStatus | '',
  });

  const companies = useMemo(() => MOCK_COMPANIES, []);
  const users = useMemo<UserType[]>(() => [MOCK_USER], []);

  const isAdmin = user?.role === 'superuser' || user?.role === 'admin';

  const filteredTodos = useMemo(() => {
    let result = todos.filter(todo => todo.projectId === selectedProject?.id);

    if (!isAdmin) {
      result = result.filter(
        todo => todo.createdBy === user?.id || todo.assignedToId === user?.id
      );
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        todo =>
          todo.title.toLowerCase().includes(query) ||
          todo.notes.toLowerCase().includes(query) ||
          todo.reference.toLowerCase().includes(query)
      );
    }

    return result.sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === 'open' ? -1 : 1;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [todos, searchQuery, selectedProject, user, isAdmin]);

  const generateReference = useCallback(() => {
    const year = new Date().getFullYear();
    const count = todos.length + 1;
    return `TD-${year}-${String(count).padStart(3, '0')}`;
  }, [todos]);

  const handlePickImage = useCallback(async (target: 'new' | 'response') => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets) {
      const newAttachments: TodoAttachment[] = result.assets.map(asset => ({
        id: `att_${Date.now()}_${Math.random()}`,
        uri: asset.uri,
        type: 'image' as const,
        name: asset.fileName || `image_${Date.now()}.jpg`,
        uploadedAt: new Date().toISOString(),
        uploadedBy: user?.id || '',
        uploadedByName: user?.name || '',
      }));

      if (target === 'new') {
        setNewTodo(prev => ({
          ...prev,
          attachments: [...prev.attachments, ...newAttachments].slice(0, 8),
        }));
      } else {
        setResponseForm(prev => ({
          ...prev,
          attachments: [...prev.attachments, ...newAttachments].slice(0, 8),
        }));
      }
    }
  }, [user]);

  const handlePickFile = useCallback(async (target: 'new' | 'response') => {
    const result = await DocumentPicker.getDocumentAsync({
      type: '*/*',
      multiple: true,
    });

    if (!result.canceled && result.assets) {
      const newAttachments: TodoAttachment[] = result.assets.map(asset => ({
        id: `att_${Date.now()}_${Math.random()}`,
        uri: asset.uri,
        type: 'file' as const,
        name: asset.name,
        uploadedAt: new Date().toISOString(),
        uploadedBy: user?.id || '',
        uploadedByName: user?.name || '',
      }));

      if (target === 'new') {
        setNewTodo(prev => ({
          ...prev,
          attachments: [...prev.attachments, ...newAttachments].slice(0, 8),
        }));
      } else {
        setResponseForm(prev => ({
          ...prev,
          attachments: [...prev.attachments, ...newAttachments].slice(0, 8),
        }));
      }
    }
  }, [user]);

  const handleRemoveAttachment = useCallback((attachmentId: string, target: 'new' | 'response') => {
    if (target === 'new') {
      setNewTodo(prev => ({
        ...prev,
        attachments: prev.attachments.filter(a => a.id !== attachmentId),
      }));
    } else {
      setResponseForm(prev => ({
        ...prev,
        attachments: prev.attachments.filter(a => a.id !== attachmentId),
      }));
    }
  }, []);

  const handleCreateTodo = useCallback(() => {
    if (!newTodo.title.trim()) {
      Alert.alert('Error', 'Please enter a subject');
      return;
    }

    if (!newTodo.assignedToId) {
      Alert.alert('Error', 'Please assign the to-do to someone');
      return;
    }

    let assignedToName = '';
    let assignedToCompany = '';

    if (newTodo.assignedToType === 'company') {
      const company = companies.find(c => c.id === newTodo.assignedToId);
      assignedToName = company?.projectManagerName || company?.ceo || '';
      assignedToCompany = company?.name || '';
    } else {
      const assignedUser = users.find(u => u.id === newTodo.assignedToId);
      assignedToName = assignedUser?.name || '';
      assignedToCompany = assignedUser?.companyName || '';
    }

    const todo: Todo = {
      id: `todo${Date.now()}`,
      reference: generateReference(),
      projectId: selectedProject?.id || '',
      title: newTodo.title,
      notes: newTodo.notes,
      priority: newTodo.priority,
      status: 'open',
      assignedToId: newTodo.assignedToId,
      assignedToName,
      assignedToCompany,
      requiredCompletionDate: newTodo.requiredCompletionDate || undefined,
      attachments: newTodo.attachments,
      responses: [],
      createdBy: user?.id || '',
      createdByName: user?.name || '',
      createdAt: new Date().toISOString(),
      syncStatus: 'pending',
    };

    setTodos([...todos, todo]);
    setShowCreateModal(false);
    setNewTodo({
      title: '',
      notes: '',
      priority: 'medium',
      assignedToType: 'user',
      assignedToId: '',
      requiredCompletionDate: '',
      attachments: [],
    });

    console.log('Todo created:', todo);
    Alert.alert('Success', 'To-do created successfully');
  }, [newTodo, companies, users, selectedProject, user, todos, generateReference]);

  const handleSubmitResponse = useCallback(() => {
    if (!selectedTodo) return;

    if (!responseForm.message.trim() && responseForm.attachments.length === 0) {
      Alert.alert('Error', 'Please add a comment or attachment');
      return;
    }

    const response: TodoResponse = {
      id: `resp_${Date.now()}`,
      userId: user?.id || '',
      userName: user?.name || '',
      userCompany: user?.companyName || '',
      message: responseForm.message,
      attachments: responseForm.attachments,
      status: responseForm.newStatus || undefined,
      timestamp: new Date().toISOString(),
    };

    const updatedTodo: Todo = {
      ...selectedTodo,
      responses: [...selectedTodo.responses, response],
      modifiedAt: new Date().toISOString(),
      modifiedBy: user?.id,
      modifiedByName: user?.name,
    };

    if (responseForm.newStatus) {
      updatedTodo.status = responseForm.newStatus;
      if (responseForm.newStatus === 'completed') {
        updatedTodo.completedAt = new Date().toISOString();
        updatedTodo.completedById = user?.id;
        updatedTodo.completedByName = user?.name;
      }
    }

    setTodos(todos.map(t => t.id === selectedTodo.id ? updatedTodo : t));
    setSelectedTodo(updatedTodo);
    setResponseForm({
      message: '',
      attachments: [],
      newStatus: '',
    });

    console.log('Response submitted:', response);
    Alert.alert('Success', 'Response submitted successfully');
  }, [selectedTodo, responseForm, user, todos]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB');
  };

  const formatDateTime = (dateString?: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return `${date.toLocaleDateString('en-GB')} ${date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
  };

  const getPriorityColor = (priority: TodoPriority) => {
    switch (priority) {
      case 'high':
        return Colors.danger;
      case 'medium':
        return Colors.warning;
      case 'low':
        return Colors.success;
    }
  };

  const isOverdue = (todo: Todo) => {
    if (!todo.requiredCompletionDate || todo.status === 'completed') return false;
    return new Date(todo.requiredCompletionDate) < new Date();
  };

  const renderAttachment = (attachment: TodoAttachment, onRemove?: () => void) => (
    <View key={attachment.id} style={styles.attachmentItem}>
      {attachment.type === 'image' ? (
        <ImageIcon size={16} color={Colors.primary} />
      ) : (
        <File size={16} color={Colors.primary} />
      )}
      <Text style={styles.attachmentName} numberOfLines={1}>
        {attachment.name}
      </Text>
      {onRemove && (
        <TouchableOpacity onPress={onRemove}>
          <X size={16} color={Colors.danger} />
        </TouchableOpacity>
      )}
    </View>
  );

  const renderTodoRow = (todo: Todo, index: number) => (
    <TouchableOpacity
      key={todo.id}
      style={[styles.todoRow, index % 2 === 0 && styles.todoRowEven]}
      onPress={() => {
        setSelectedTodo(todo);
        setShowDetailsModal(true);
      }}
    >
      <View style={styles.todoCell1}>
        <Text style={[styles.todoCellText, todo.status === 'completed' && styles.completedText]}>
          {todo.reference}
        </Text>
      </View>
      <View style={styles.todoCell2}>
        <Text style={[styles.todoCellText, todo.status === 'completed' && styles.completedText]} numberOfLines={1}>
          {todo.title}
        </Text>
      </View>
      <View style={styles.todoCell3}>
        <Text style={[styles.todoCellText, todo.status === 'completed' && styles.completedText]} numberOfLines={1}>
          {todo.assignedToName}
        </Text>
      </View>
      <View style={styles.todoCell4}>
        <Text style={[styles.todoCellText, { color: getPriorityColor(todo.priority) }]}>
          {todo.priority.toUpperCase()}
        </Text>
      </View>
      <View style={styles.todoCell5}>
        <View style={[styles.statusBadge, { backgroundColor: todo.status === 'completed' ? `${Colors.success}20` : `${Colors.info}20` }]}>
          <Text style={[styles.statusText, { color: todo.status === 'completed' ? Colors.success : Colors.info }]}>
            {todo.status === 'completed' ? t.todos.done : t.todos.open.toUpperCase()}
          </Text>
        </View>
      </View>
      <View style={styles.todoCell6}>
        <Text style={[styles.todoCellText, isOverdue(todo) && { color: Colors.danger }, todo.status === 'completed' && styles.completedText]}>
          {formatDate(todo.requiredCompletionDate)}
        </Text>
      </View>
      <View style={styles.todoCell7}>
        <Text style={[styles.todoCellText, todo.status === 'completed' && styles.completedText]}>
          {formatDateTime(todo.status === 'completed' ? todo.completedAt : todo.createdAt)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Header title={t.todos.title} />

      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder={t.todos.searchTodos}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <Button
          title={t.todos.newTodo}
          onPress={() => setShowCreateModal(true)}
          style={styles.newButton}
        />
      </View>

      <Card style={styles.tableCard}>
        <ScrollView horizontal showsHorizontalScrollIndicator={true}>
          <View>
            <View style={styles.tableHeader}>
              <View style={styles.todoCell1}>
                <Text style={styles.headerText}>{t.todos.reference}</Text>
              </View>
              <View style={styles.todoCell2}>
                <Text style={styles.headerText}>{t.todos.subject}</Text>
              </View>
              <View style={styles.todoCell3}>
                <Text style={styles.headerText}>{t.todos.assignedTo}</Text>
              </View>
              <View style={styles.todoCell4}>
                <Text style={styles.headerText}>{t.todos.priority}</Text>
              </View>
              <View style={styles.todoCell5}>
                <Text style={styles.headerText}>{t.common.status}</Text>
              </View>
              <View style={styles.todoCell6}>
                <Text style={styles.headerText}>{t.todos.dueDate}</Text>
              </View>
              <View style={styles.todoCell7}>
                <Text style={styles.headerText}>{t.todos.dateTime}</Text>
              </View>
            </View>

            <ScrollView style={styles.tableBody}>
              {filteredTodos.length === 0 ? (
                <View style={styles.emptyRow}>
                  <CheckSquare size={32} color={Colors.textSecondary} />
                  <Text style={styles.emptyText}>{t.todos.noTodosFound}</Text>
                </View>
              ) : (
                filteredTodos.map((todo, index) => renderTodoRow(todo, index))
              )}
            </ScrollView>
          </View>
        </ScrollView>
      </Card>

      <Modal visible={showCreateModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.todos.newTodo}</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>{t.todos.reference}</Text>
                <Text style={styles.referenceText}>{generateReference()}</Text>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>{t.todos.subject} *</Text>
                <TextInput
                  style={styles.input}
                  value={newTodo.title}
                  onChangeText={text => setNewTodo({ ...newTodo, title: text })}
                  placeholder={t.todos.subject}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>{t.todos.assignedTo} *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={newTodo.assignedToType}
                    onValueChange={value => setNewTodo({ ...newTodo, assignedToType: value as 'user' | 'company' | 'group', assignedToId: '' })}
                    style={styles.picker}
                  >
                    <Picker.Item label={t.todos.staffMember} value="user" />
                    <Picker.Item label={t.todos.company} value="company" />
                    <Picker.Item label={t.todos.group} value="group" />
                  </Picker>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>
                  {newTodo.assignedToType === 'user' 
                    ? t.todos.selectStaffMember 
                    : newTodo.assignedToType === 'company'
                    ? t.todos.selectCompany
                    : t.todos.selectGroup} *
                </Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={newTodo.assignedToId}
                    onValueChange={value => setNewTodo({ ...newTodo, assignedToId: value })}
                    style={styles.picker}
                  >
                    <Picker.Item 
                      label={newTodo.assignedToType === 'user' ? t.todos.selectStaffMember : newTodo.assignedToType === 'company' ? t.todos.selectCompany : t.todos.selectGroup} 
                      value="" 
                    />
                    {newTodo.assignedToType === 'user'
                      ? users.map(u => (
                          <Picker.Item key={u.id} label={`${u.name} (${u.companyName})`} value={u.id} />
                        ))
                      : newTodo.assignedToType === 'company'
                      ? companies.map(c => (
                          <Picker.Item key={c.id} label={c.name} value={c.id} />
                        ))
                      : groups.map(g => (
                          <Picker.Item key={g.id} label={`${g.name} (${g.members.length} members)`} value={g.id} />
                        ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>{t.common.notes}</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={newTodo.notes}
                  onChangeText={text => setNewTodo({ ...newTodo, notes: text })}
                  placeholder={t.common.notes}
                  multiline
                  numberOfLines={4}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>{t.todos.priority}</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={newTodo.priority}
                    onValueChange={value => setNewTodo({ ...newTodo, priority: value as TodoPriority })}
                    style={styles.picker}
                  >
                    <Picker.Item label={t.todos.high} value="high" />
                    <Picker.Item label={t.todos.medium} value="medium" />
                    <Picker.Item label={t.todos.low} value="low" />
                  </Picker>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>{t.todos.requiredCompletionDate} ({t.common.optional})</Text>
                <DatePicker
                  value={newTodo.requiredCompletionDate}
                  onChange={date => setNewTodo({ ...newTodo, requiredCompletionDate: date })}
                  placeholder={t.common.select}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>{t.common.attachments} (Max 8)</Text>
                <View style={styles.attachmentButtons}>
                  <Button
                    title={t.todos.addImage}
                    onPress={() => handlePickImage('new')}
                    variant="outline"
                    icon={<ImageIcon size={16} color={Colors.primary} />}
                    style={{ flex: 1 }}
                    disabled={newTodo.attachments.length >= 8}
                  />
                  <Button
                    title={t.todos.addFile}
                    onPress={() => handlePickFile('new')}
                    variant="outline"
                    icon={<File size={16} color={Colors.primary} />}
                    style={{ flex: 1 }}
                    disabled={newTodo.attachments.length >= 8}
                  />
                </View>
                {newTodo.attachments.length > 0 && (
                  <View style={styles.attachmentList}>
                    {newTodo.attachments.map(att =>
                      renderAttachment(att, () => handleRemoveAttachment(att.id, 'new'))
                    )}
                  </View>
                )}
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                title={t.common.cancel}
                onPress={() => setShowCreateModal(false)}
                variant="outline"
                style={{ flex: 1 }}
              />
              <Button title={t.todos.saveTodo} onPress={handleCreateTodo} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showDetailsModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.todos.todoDetails}</Text>
              <TouchableOpacity onPress={() => setShowDetailsModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {selectedTodo && (
              <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                <View style={styles.detailsSection}>
                  <Text style={styles.referenceText}>{selectedTodo.reference}</Text>
                  <View style={styles.statusRow}>
                    <View style={[styles.priorityBadge, { backgroundColor: `${getPriorityColor(selectedTodo.priority)}20` }]}>
                      <Text style={[styles.priorityText, { color: getPriorityColor(selectedTodo.priority) }]}>
                        {selectedTodo.priority.toUpperCase()}
                      </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: selectedTodo.status === 'completed' ? `${Colors.success}20` : `${Colors.info}20` }]}>
                      <Text style={[styles.statusText, { color: selectedTodo.status === 'completed' ? Colors.success : Colors.info }]}>
                        {selectedTodo.status === 'completed' ? t.todos.completed.toUpperCase() : t.todos.open.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.detailsSection}>
                  <Text style={styles.detailsSectionTitle}>{t.todos.subject}</Text>
                  <Text style={styles.detailsText}>{selectedTodo.title}</Text>
                </View>

                {selectedTodo.notes && (
                  <View style={styles.detailsSection}>
                    <Text style={styles.detailsSectionTitle}>{t.common.notes}</Text>
                    <Text style={styles.detailsText}>{selectedTodo.notes}</Text>
                  </View>
                )}

                <View style={styles.detailsSection}>
                  <Text style={styles.detailsSectionTitle}>{t.todos.assignedTo}</Text>
                  <Text style={styles.detailsText}>
                    {selectedTodo.assignedToName} ({selectedTodo.assignedToCompany})
                  </Text>
                </View>

                {selectedTodo.requiredCompletionDate && (
                  <View style={styles.detailsSection}>
                    <Text style={styles.detailsSectionTitle}>{t.todos.requiredCompletionDate}</Text>
                    <Text style={[styles.detailsText, isOverdue(selectedTodo) && { color: Colors.danger }]}>
                      {formatDate(selectedTodo.requiredCompletionDate)}
                    </Text>
                  </View>
                )}

                <View style={styles.detailsSection}>
                  <Text style={styles.detailsSectionTitle}>{t.todos.createdBy}</Text>
                  <Text style={styles.detailsText}>{selectedTodo.createdByName}</Text>
                  <Text style={styles.detailsSubtext}>{formatDateTime(selectedTodo.createdAt)}</Text>
                </View>

                {selectedTodo.attachments.length > 0 && (
                  <View style={styles.detailsSection}>
                    <Text style={styles.detailsSectionTitle}>{t.common.attachments}</Text>
                    <View style={styles.attachmentList}>
                      {selectedTodo.attachments.map(att => renderAttachment(att))}
                    </View>
                  </View>
                )}

                {selectedTodo.responses.length > 0 && (
                  <View style={styles.detailsSection}>
                    <Text style={styles.detailsSectionTitle}>{t.todos.responseHistory}</Text>
                    {selectedTodo.responses.map(resp => (
                      <View key={resp.id} style={styles.responseItem}>
                        <View style={styles.responseHeader}>
                          <Text style={styles.responseUser}>{resp.userName}</Text>
                          <Text style={styles.responseTime}>{formatDateTime(resp.timestamp)}</Text>
                        </View>
                        {resp.message && <Text style={styles.responseMessage}>{resp.message}</Text>}
                        {resp.attachments.length > 0 && (
                          <View style={styles.attachmentList}>
                            {resp.attachments.map(att => renderAttachment(att))}
                          </View>
                        )}
                        {resp.status && (
                          <View style={styles.responseStatus}>
                            <Text style={styles.responseStatusText}>{t.common.status}: {resp.status.toUpperCase()}</Text>
                          </View>
                        )}
                      </View>
                    ))}
                  </View>
                )}

                <View style={styles.detailsSection}>
                  <Text style={styles.detailsSectionTitle}>{t.todos.addResponse}</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={responseForm.message}
                    onChangeText={text => setResponseForm({ ...responseForm, message: text })}
                    placeholder={t.common.notes}
                    multiline
                    numberOfLines={4}
                  />

                  <View style={styles.attachmentButtons}>
                    <Button
                      title={t.todos.addImage}
                      onPress={() => handlePickImage('response')}
                      variant="outline"
                      icon={<ImageIcon size={16} color={Colors.primary} />}
                      style={{ flex: 1 }}
                      disabled={responseForm.attachments.length >= 8}
                    />
                    <Button
                      title={t.todos.addFile}
                      onPress={() => handlePickFile('response')}
                      variant="outline"
                      icon={<File size={16} color={Colors.primary} />}
                      style={{ flex: 1 }}
                      disabled={responseForm.attachments.length >= 8}
                    />
                  </View>

                  {responseForm.attachments.length > 0 && (
                    <View style={styles.attachmentList}>
                      {responseForm.attachments.map(att =>
                        renderAttachment(att, () => handleRemoveAttachment(att.id, 'response'))
                      )}
                    </View>
                  )}

                  <View style={styles.formGroup}>
                    <Text style={styles.label}>{t.todos.updateStatus} ({t.common.optional})</Text>
                    <View style={styles.pickerContainer}>
                      <Picker
                        selectedValue={responseForm.newStatus}
                        onValueChange={value => setResponseForm({ ...responseForm, newStatus: value as TodoStatus | '' })}
                        style={styles.picker}
                      >
                        <Picker.Item label={t.todos.noChange} value="" />
                        <Picker.Item label={t.todos.open} value="open" />
                        <Picker.Item label={t.todos.completed} value="completed" />
                      </Picker>
                    </View>
                  </View>

                  <Button
                    title={t.todos.submitResponse}
                    onPress={handleSubmitResponse}
                    icon={<Send size={16} color={Colors.surface} />}
                  />
                </View>
              </ScrollView>
            )}

            <View style={styles.modalFooter}>
              <Button
                title={t.common.close}
                onPress={() => setShowDetailsModal(false)}
                variant="outline"
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  searchBar: {
    flexDirection: 'row',
    padding: Spacing.lg,
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.background,
  },
  newButton: {
    paddingHorizontal: Spacing.lg,
  },
  tableCard: {
    margin: Spacing.lg,
    padding: 0,
    flex: 1,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: Colors.primary,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  tableBody: {
    maxHeight: '100%',
  },
  headerText: {
    fontSize: 12,
    fontWeight: 'bold' as const,
    color: Colors.surface,
    textTransform: 'uppercase',
  },
  todoRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
    paddingVertical: Spacing.sm,
  },
  todoRowEven: {
    backgroundColor: Colors.muted,
  },
  todoCell1: {
    width: 100,
    padding: Spacing.sm,
    justifyContent: 'center',
  },
  todoCell2: {
    width: 200,
    padding: Spacing.sm,
    justifyContent: 'center',
  },
  todoCell3: {
    width: 150,
    padding: Spacing.sm,
    justifyContent: 'center',
  },
  todoCell4: {
    width: 80,
    padding: Spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  todoCell5: {
    width: 80,
    padding: Spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  todoCell6: {
    width: 100,
    padding: Spacing.sm,
    justifyContent: 'center',
  },
  todoCell7: {
    width: 140,
    padding: Spacing.sm,
    justifyContent: 'center',
  },
  todoCellText: {
    fontSize: 12,
    color: Colors.textPrimary,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: Colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold' as const,
  },
  emptyRow: {
    padding: Spacing.xl * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
  },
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
  modalFooter: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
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
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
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
  referenceText: {
    fontSize: 16,
    fontWeight: 'bold' as const,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  attachmentButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  attachmentList: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    backgroundColor: Colors.muted,
    borderRadius: 8,
  },
  attachmentName: {
    flex: 1,
    fontSize: 12,
    color: Colors.textPrimary,
  },
  detailsSection: {
    marginBottom: Spacing.lg,
  },
  detailsSectionTitle: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    marginBottom: Spacing.xs,
  },
  detailsText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  detailsSubtext: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  statusRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  priorityBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: 'bold' as const,
  },
  responseItem: {
    padding: Spacing.md,
    backgroundColor: Colors.muted,
    borderRadius: 8,
    marginBottom: Spacing.md,
  },
  responseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  responseUser: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  responseTime: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  responseMessage: {
    fontSize: 12,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  responseStatus: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  responseStatusText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: Colors.info,
  },
});

import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, TouchableOpacity, TextInput, Modal, Alert, Image } from 'react-native';
import { Stack } from 'expo-router';
import { Users, Building2, Plus, X, Edit, Trash2, Check, XCircle, Upload } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import { useAuth } from '@/contexts/AuthContext';

type TabType = 'users' | 'companies';

type User = {
  id: string;
  name: string;
  email: string;
  company: string;
  role: string;
  status: 'active' | 'pending' | 'rejected';
};

type Company = {
  id: string;
  name: string;
  type: string;
  ceo: string;
  email?: string;
  status: 'active' | 'pending';
  logo?: string;
  address?: string;
  telephone?: string;
  projectManagerName?: string;
  projectManagerPosition?: string;
  projectManagerMobile?: string;
  projectManagerZalo?: string;
};

export default function UserManagementScreen() {
  const { user: currentUser } = useAuth();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabType>('users');
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showAddCompanyModal, setShowAddCompanyModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    company: '',
    role: 'Contractor',
    password: '',
  });

  const [newCompany, setNewCompany] = useState({
    name: '',
    type: 'Contractor',
    ceo: '',
    email: '',
    logo: '',
    address: '',
    telephone: '',
    projectManagerName: '',
    projectManagerPosition: '',
    projectManagerMobile: '',
    projectManagerZalo: '',
  });

  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [showEditCompanyModal, setShowEditCompanyModal] = useState(false);

  const [users, setUsers] = useState<User[]>([
    {
      id: '1',
      name: 'John Smith',
      email: 'john@example.com',
      company: 'ABC Construction',
      role: 'Engineer',
      status: 'active',
    },
    {
      id: '2',
      name: 'Jane Doe',
      email: 'jane@example.com',
      company: 'XYZ Electrical',
      role: 'Contractor',
      status: 'pending',
    },
    {
      id: '3',
      name: 'Bob Wilson',
      email: 'bob@example.com',
      company: 'ProTrac Systems',
      role: 'Admin',
      status: 'active',
    },
  ]);

  const [companies, setCompanies] = useState<Company[]>([
    {
      id: '1',
      name: 'ABC Construction',
      type: 'Contractor',
      ceo: 'Michael Brown',
      email: 'info@abc.com',
      status: 'active',
    },
    {
      id: '2',
      name: 'XYZ Electrical',
      type: 'Contractor',
      ceo: 'Sarah Johnson',
      email: 'contact@xyz.com',
      status: 'active',
    },
    {
      id: '3',
      name: 'New Builders Inc',
      type: 'Contractor',
      ceo: 'Tom Davis',
      email: 'tom@newbuilders.com',
      status: 'pending',
    },
  ]);

  const canManageUsers = currentUser?.role === 'superuser' || currentUser?.role === 'admin';

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return Colors.success;
      case 'pending':
        return Colors.warning;
      case 'rejected':
        return Colors.danger;
      default:
        return Colors.textSecondary;
    }
  };

  const handleAddUser = () => {
    if (!newUser.name || !newUser.email || !newUser.company) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const user: User = {
      id: Date.now().toString(),
      name: newUser.name,
      email: newUser.email,
      company: newUser.company,
      role: newUser.role,
      status: 'active',
    };

    setUsers([...users, user]);
    Alert.alert('Success', 'User added successfully');
    setShowAddUserModal(false);
    setNewUser({ name: '', email: '', company: '', role: 'Contractor', password: '' });
  };

  const handleApproveUser = (userId: string) => {
    setUsers(users.map(u => u.id === userId ? { ...u, status: 'active' as const } : u));
    Alert.alert('Success', 'User approved');
  };

  const handleRejectUser = (userId: string) => {
    Alert.alert(
      'Confirm Rejection',
      'Are you sure you want to reject this user?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: () => {
            setUsers(users.map(u => u.id === userId ? { ...u, status: 'rejected' as const } : u));
            Alert.alert('User Rejected', 'The user has been rejected');
          },
        },
      ]
    );
  };

  const handleDeleteUser = (userId: string) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this user?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setUsers(users.filter(u => u.id !== userId));
            Alert.alert('Success', 'User deleted');
          },
        },
      ]
    );
  };

  const handleAddCompany = () => {
    if (!newCompany.name || !newCompany.ceo) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const company: Company = {
      id: Date.now().toString(),
      name: newCompany.name,
      type: newCompany.type,
      ceo: newCompany.ceo,
      email: newCompany.email,
      status: 'active',
      logo: newCompany.logo,
    };

    setCompanies([...companies, company]);
    Alert.alert('Success', 'Company added successfully');
    setShowAddCompanyModal(false);
    setNewCompany({ 
      name: '', 
      type: 'Contractor', 
      ceo: '', 
      email: '', 
      logo: '',
      address: '',
      telephone: '',
      projectManagerName: '',
      projectManagerPosition: '',
      projectManagerMobile: '',
      projectManagerZalo: '',
    });
  };

  const handleApproveCompany = (companyId: string) => {
    setCompanies(companies.map(c => c.id === companyId ? { ...c, status: 'active' as const } : c));
    Alert.alert('Success', 'Company approved');
  };

  const handleDeleteCompany = (companyId: string) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this company?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setCompanies(companies.filter(c => c.id !== companyId));
            Alert.alert('Success', 'Company deleted');
          },
        },
      ]
    );
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredCompanies = companies.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEditUser = () => {
    if (!editingUser) return;
    
    if (!editingUser.name || !editingUser.email || !editingUser.company) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const updatedUsers = users.map(u => 
      u.id === editingUser.id ? editingUser : u
    );
    setUsers(updatedUsers);
    Alert.alert('Success', 'User updated successfully');
    setShowEditUserModal(false);
    setEditingUser(null);
  };

  const handleEditCompany = () => {
    if (!editingCompany) return;
    
    if (!editingCompany.name || !editingCompany.ceo) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const updatedCompanies = companies.map(c => 
      c.id === editingCompany.id ? editingCompany : c
    );
    setCompanies(updatedCompanies);
    Alert.alert('Success', 'Company updated successfully');
    setShowEditCompanyModal(false);
    setEditingCompany(null);
  };

  const handleUploadLogo = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        if (editingCompany) {
          setEditingCompany({ ...editingCompany, logo: result.assets[0].uri });
        } else {
          setNewCompany({ ...newCompany, logo: result.assets[0].uri });
        }
        Alert.alert('Success', 'Logo uploaded successfully');
      }
    } catch (error) {
      console.error('Logo upload error:', error);
      Alert.alert('Error', 'Failed to upload logo');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ title: 'User Management', headerShown: true }} />
      
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'users' && styles.tabActive]}
          onPress={() => {
            setActiveTab('users');
            setSearchQuery('');
          }}
          testID="tab-users"
        >
          <Users size={20} color={activeTab === 'users' ? Colors.primary : Colors.textSecondary} />
          <Text style={[styles.tabText, activeTab === 'users' && styles.tabTextActive]}>
            Users
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'companies' && styles.tabActive]}
          onPress={() => {
            setActiveTab('companies');
            setSearchQuery('');
          }}
          testID="tab-companies"
        >
          <Building2 size={20} color={activeTab === 'companies' ? Colors.primary : Colors.textSecondary} />
          <Text style={[styles.tabText, activeTab === 'companies' && styles.tabTextActive]}>
            Companies
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Input
          placeholder={`Search ${activeTab}...`}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        {activeTab === 'users' ? (
          <View style={styles.list}>
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>User Accounts</Text>
                <Text style={styles.subtitle}>
                  {users.filter(u => u.status === 'pending').length} pending approval
                </Text>
              </View>
              {canManageUsers && (
                <Button
                  title="Add User"
                  onPress={() => setShowAddUserModal(true)}
                  icon={<Plus size={18} color={Colors.surface} />}
                />
              )}
            </View>
            {filteredUsers.map((user) => (
              <Card key={user.id} style={styles.card} testID={`user-${user.id}`}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardTitleRow}>
                    <Text style={styles.cardTitle}>{user.name}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(user.status)}20` }]}> 
                      <Text style={[styles.statusText, { color: getStatusColor(user.status) }]}>
                        {user.status}
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.infoLabel}>Email:</Text>
                  <Text style={styles.infoValue}>{user.email}</Text>
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.infoLabel}>Company:</Text>
                  <Text style={styles.infoValue}>{user.company}</Text>
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.infoLabel}>Role:</Text>
                  <Text style={styles.infoValue}>{user.role}</Text>
                </View>
                {canManageUsers && (
                  <View style={styles.actions}>
                    {user.status === 'pending' && (
                      <>
                        <TouchableOpacity
                          style={[styles.actionButton, styles.approveButton]}
                          onPress={() => handleApproveUser(user.id)}
                        >
                          <Check size={16} color={Colors.success} />
                          <Text style={[styles.actionText, { color: Colors.success }]}>Approve</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.actionButton, styles.rejectButton]}
                          onPress={() => handleRejectUser(user.id)}
                        >
                          <XCircle size={16} color={Colors.danger} />
                          <Text style={[styles.actionText, { color: Colors.danger }]}>Reject</Text>
                        </TouchableOpacity>
                      </>
                    )}
                    {user.status === 'active' && (
                      <>
                        <TouchableOpacity
                          style={styles.actionButton}
                          onPress={() => {
                            setEditingUser(user);
                            setShowEditUserModal(true);
                          }}
                        >
                          <Edit size={16} color={Colors.primary} />
                          <Text style={[styles.actionText, { color: Colors.primary }]}>Edit</Text>
                        </TouchableOpacity>
                        {currentUser?.role === 'superuser' && (
                          <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => handleDeleteUser(user.id)}
                          >
                            <Trash2 size={16} color={Colors.danger} />
                            <Text style={[styles.actionText, { color: Colors.danger }]}>Delete</Text>
                          </TouchableOpacity>
                        )}
                      </>
                    )}
                  </View>
                )}
              </Card>
            ))}
          </View>
        ) : (
          <View style={styles.list}>
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>Companies</Text>
                <Text style={styles.subtitle}>
                  {companies.filter(c => c.status === 'pending').length} pending verification
                </Text>
              </View>
              {canManageUsers && (
                <Button
                  title="Add Company"
                  onPress={() => setShowAddCompanyModal(true)}
                  icon={<Plus size={18} color={Colors.surface} />}
                />
              )}
            </View>
            {filteredCompanies.map((company) => (
              <Card key={company.id} style={styles.card} testID={`company-${company.id}`}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardTitleRow}>
                    <View style={styles.companyTitleContainer}>
                      {company.logo ? (
                        <Image source={{ uri: company.logo }} style={styles.companyLogo} />
                      ) : (
                        <View style={styles.companyLogoPlaceholder}>
                          <Building2 size={24} color={Colors.textSecondary} />
                        </View>
                      )}
                      <Text style={styles.cardTitle}>{company.name}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(company.status)}20` }]}>
                      <Text style={[styles.statusText, { color: getStatusColor(company.status) }]}>
                        {company.status}
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.infoLabel}>Type:</Text>
                  <Text style={styles.infoValue}>{company.type}</Text>
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.infoLabel}>CEO:</Text>
                  <Text style={styles.infoValue}>{company.ceo}</Text>
                </View>
                {company.email && (
                  <View style={styles.cardInfo}>
                    <Text style={styles.infoLabel}>Email:</Text>
                    <Text style={styles.infoValue}>{company.email}</Text>
                  </View>
                )}
                {canManageUsers && (
                  <View style={styles.actions}>
                    {company.status === 'pending' && (
                      <TouchableOpacity
                        style={[styles.actionButton, styles.approveButton]}
                        onPress={() => handleApproveCompany(company.id)}
                      >
                        <Check size={16} color={Colors.success} />
                        <Text style={[styles.actionText, { color: Colors.success }]}>Approve</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => {
                        setEditingCompany(company);
                        setShowEditCompanyModal(true);
                      }}
                    >
                      <Edit size={16} color={Colors.primary} />
                      <Text style={[styles.actionText, { color: Colors.primary }]}>Edit</Text>
                    </TouchableOpacity>
                    {currentUser?.role === 'superuser' && (
                      <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => handleDeleteCompany(company.id)}
                      >
                        <Trash2 size={16} color={Colors.danger} />
                        <Text style={[styles.actionText, { color: Colors.danger }]}>Delete</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal visible={showAddUserModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New User</Text>
              <TouchableOpacity onPress={() => setShowAddUserModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Name *</Text>
                <TextInput
                  style={styles.input}
                  value={newUser.name}
                  onChangeText={(text) => setNewUser({ ...newUser, name: text })}
                  placeholder="Enter full name"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Email *</Text>
                <TextInput
                  style={styles.input}
                  value={newUser.email}
                  onChangeText={(text) => setNewUser({ ...newUser, email: text })}
                  placeholder="Enter email address"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Company *</Text>
                <TextInput
                  style={styles.input}
                  value={newUser.company}
                  onChangeText={(text) => setNewUser({ ...newUser, company: text })}
                  placeholder="Select or enter company"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Role *</Text>
                <View style={styles.roleOptions}>
                  {['Admin', 'Engineer', 'Contractor', 'Inspector'].map((role) => (
                    <TouchableOpacity
                      key={role}
                      style={[
                        styles.roleOption,
                        newUser.role === role && styles.roleOptionActive,
                      ]}
                      onPress={() => setNewUser({ ...newUser, role })}
                    >
                      <Text
                        style={[
                          styles.roleOptionText,
                          newUser.role === role && styles.roleOptionTextActive,
                        ]}
                      >
                        {role}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Temporary Password *</Text>
                <TextInput
                  style={styles.input}
                  value={newUser.password}
                  onChangeText={(text) => setNewUser({ ...newUser, password: text })}
                  placeholder="Enter temporary password"
                  secureTextEntry
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                title="Cancel"
                onPress={() => setShowAddUserModal(false)}
                variant="outline"
                style={{ flex: 1 }}
              />
              <Button
                title="Add User"
                onPress={handleAddUser}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showAddCompanyModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Company</Text>
              <TouchableOpacity onPress={() => setShowAddCompanyModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Company Logo</Text>
                {newCompany.logo ? (
                  <View style={styles.logoPreviewContainer}>
                    <Image source={{ uri: newCompany.logo }} style={styles.logoPreview} />
                    <TouchableOpacity
                      style={styles.removeLogoButton}
                      onPress={() => setNewCompany({ ...newCompany, logo: '' })}
                    >
                      <X size={16} color={Colors.surface} />
                    </TouchableOpacity>
                  </View>
                ) : null}
                <TouchableOpacity
                  style={styles.uploadButton}
                  onPress={handleUploadLogo}
                >
                  <Upload size={18} color={Colors.primary} />
                  <Text style={styles.uploadButtonText}>Upload Logo from Device</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Company Name *</Text>
                <TextInput
                  style={styles.input}
                  value={newCompany.name}
                  onChangeText={(text) => setNewCompany({ ...newCompany, name: text })}
                  placeholder="Enter company name"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Company Type *</Text>
                <View style={styles.roleOptions}>
                  {['Client', 'Contractor', 'Consultant', 'Supplier', 'Design Management'].map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.roleOption,
                        newCompany.type === type && styles.roleOptionActive,
                      ]}
                      onPress={() => setNewCompany({ ...newCompany, type })}
                    >
                      <Text
                        style={[
                          styles.roleOptionText,
                          newCompany.type === type && styles.roleOptionTextActive,
                        ]}
                      >
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>CEO / Contact Person *</Text>
                <TextInput
                  style={styles.input}
                  value={newCompany.ceo}
                  onChangeText={(text) => setNewCompany({ ...newCompany, ceo: text })}
                  placeholder="Enter CEO or contact person name"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Company Address</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={newCompany.address}
                  onChangeText={(text) => setNewCompany({ ...newCompany, address: text })}
                  placeholder="Enter company address"
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Telephone</Text>
                <TextInput
                  style={styles.input}
                  value={newCompany.telephone}
                  onChangeText={(text) => setNewCompany({ ...newCompany, telephone: text })}
                  placeholder="Enter company telephone"
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={newCompany.email}
                  onChangeText={(text) => setNewCompany({ ...newCompany, email: text })}
                  placeholder="Enter company email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.sectionDivider}>
                <Text style={styles.sectionTitle}>Project Manager Information</Text>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Project Manager Name</Text>
                <TextInput
                  style={styles.input}
                  value={newCompany.projectManagerName}
                  onChangeText={(text) => setNewCompany({ ...newCompany, projectManagerName: text })}
                  placeholder="Enter PM name"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Position</Text>
                <TextInput
                  style={styles.input}
                  value={newCompany.projectManagerPosition}
                  onChangeText={(text) => setNewCompany({ ...newCompany, projectManagerPosition: text })}
                  placeholder="Enter PM position"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Mobile</Text>
                <TextInput
                  style={styles.input}
                  value={newCompany.projectManagerMobile}
                  onChangeText={(text) => setNewCompany({ ...newCompany, projectManagerMobile: text })}
                  placeholder="Enter PM mobile"
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Zalo</Text>
                <TextInput
                  style={styles.input}
                  value={newCompany.projectManagerZalo}
                  onChangeText={(text) => setNewCompany({ ...newCompany, projectManagerZalo: text })}
                  placeholder="Enter PM Zalo ID"
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                title="Cancel"
                onPress={() => setShowAddCompanyModal(false)}
                variant="outline"
                style={{ flex: 1 }}
              />
              <Button
                title="Add Company"
                onPress={handleAddCompany}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showEditUserModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit User</Text>
              <TouchableOpacity onPress={() => {
                setShowEditUserModal(false);
                setEditingUser(null);
              }}>
                <X size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {editingUser && (
              <ScrollView style={styles.modalBody}>
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Name *</Text>
                  <TextInput
                    style={styles.input}
                    value={editingUser.name}
                    onChangeText={(text) => setEditingUser({ ...editingUser, name: text })}
                    placeholder="Enter full name"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Email *</Text>
                  <TextInput
                    style={styles.input}
                    value={editingUser.email}
                    onChangeText={(text) => setEditingUser({ ...editingUser, email: text })}
                    placeholder="Enter email address"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Company *</Text>
                  <TextInput
                    style={styles.input}
                    value={editingUser.company}
                    onChangeText={(text) => setEditingUser({ ...editingUser, company: text })}
                    placeholder="Select or enter company"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Role *</Text>
                  <View style={styles.roleOptions}>
                    {['Admin', 'Engineer', 'Contractor', 'Inspector'].map((role) => (
                      <TouchableOpacity
                        key={role}
                        style={[
                          styles.roleOption,
                          editingUser.role === role && styles.roleOptionActive,
                        ]}
                        onPress={() => setEditingUser({ ...editingUser, role })}
                      >
                        <Text
                          style={[
                            styles.roleOptionText,
                            editingUser.role === role && styles.roleOptionTextActive,
                          ]}
                        >
                          {role}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Status</Text>
                  <View style={styles.roleOptions}>
                    {['active', 'pending', 'rejected'].map((status) => (
                      <TouchableOpacity
                        key={status}
                        style={[
                          styles.roleOption,
                          editingUser.status === status && styles.roleOptionActive,
                        ]}
                        onPress={() => setEditingUser({ ...editingUser, status: status as 'active' | 'pending' | 'rejected' })}
                      >
                        <Text
                          style={[
                            styles.roleOptionText,
                            editingUser.status === status && styles.roleOptionTextActive,
                          ]}
                        >
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </ScrollView>
            )}

            <View style={styles.modalFooter}>
              <Button
                title="Cancel"
                onPress={() => {
                  setShowEditUserModal(false);
                  setEditingUser(null);
                }}
                variant="outline"
                style={{ flex: 1 }}
              />
              <Button
                title="Save Changes"
                onPress={handleEditUser}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showEditCompanyModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Company</Text>
              <TouchableOpacity onPress={() => {
                setShowEditCompanyModal(false);
                setEditingCompany(null);
              }}>
                <X size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {editingCompany && (
              <ScrollView style={styles.modalBody}>
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Company Logo</Text>
                  {editingCompany.logo ? (
                    <View style={styles.logoPreviewContainer}>
                      <Image source={{ uri: editingCompany.logo }} style={styles.logoPreview} />
                      <TouchableOpacity
                        style={styles.removeLogoButton}
                        onPress={() => setEditingCompany({ ...editingCompany, logo: '' })}
                      >
                        <X size={16} color={Colors.surface} />
                      </TouchableOpacity>
                    </View>
                  ) : null}
                  <TouchableOpacity
                    style={styles.uploadButton}
                    onPress={handleUploadLogo}
                  >
                    <Upload size={18} color={Colors.primary} />
                    <Text style={styles.uploadButtonText}>Upload Logo from Device</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Company Name *</Text>
                  <TextInput
                    style={styles.input}
                    value={editingCompany.name}
                    onChangeText={(text) => setEditingCompany({ ...editingCompany, name: text })}
                    placeholder="Enter company name"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Company Type *</Text>
                  <View style={styles.roleOptions}>
                    {['Client', 'Contractor', 'Consultant', 'Supplier', 'Design Management'].map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.roleOption,
                          editingCompany.type === type && styles.roleOptionActive,
                        ]}
                        onPress={() => setEditingCompany({ ...editingCompany, type })}
                      >
                        <Text
                          style={[
                            styles.roleOptionText,
                            editingCompany.type === type && styles.roleOptionTextActive,
                          ]}
                        >
                          {type}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>CEO / Contact Person *</Text>
                  <TextInput
                    style={styles.input}
                    value={editingCompany.ceo}
                    onChangeText={(text) => setEditingCompany({ ...editingCompany, ceo: text })}
                    placeholder="Enter CEO or contact person name"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Company Address</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={editingCompany.address || ''}
                    onChangeText={(text) => setEditingCompany({ ...editingCompany, address: text })}
                    placeholder="Enter company address"
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Telephone</Text>
                  <TextInput
                    style={styles.input}
                    value={editingCompany.telephone || ''}
                    onChangeText={(text) => setEditingCompany({ ...editingCompany, telephone: text })}
                    placeholder="Enter company telephone"
                    keyboardType="phone-pad"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Email</Text>
                  <TextInput
                    style={styles.input}
                    value={editingCompany.email || ''}
                    onChangeText={(text) => setEditingCompany({ ...editingCompany, email: text })}
                    placeholder="Enter company email"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.sectionDivider}>
                  <Text style={styles.sectionTitle}>Project Manager Information</Text>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Project Manager Name</Text>
                  <TextInput
                    style={styles.input}
                    value={editingCompany.projectManagerName || ''}
                    onChangeText={(text) => setEditingCompany({ ...editingCompany, projectManagerName: text })}
                    placeholder="Enter PM name"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Position</Text>
                  <TextInput
                    style={styles.input}
                    value={editingCompany.projectManagerPosition || ''}
                    onChangeText={(text) => setEditingCompany({ ...editingCompany, projectManagerPosition: text })}
                    placeholder="Enter PM position"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Mobile</Text>
                  <TextInput
                    style={styles.input}
                    value={editingCompany.projectManagerMobile || ''}
                    onChangeText={(text) => setEditingCompany({ ...editingCompany, projectManagerMobile: text })}
                    placeholder="Enter PM mobile"
                    keyboardType="phone-pad"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Zalo</Text>
                  <TextInput
                    style={styles.input}
                    value={editingCompany.projectManagerZalo || ''}
                    onChangeText={(text) => setEditingCompany({ ...editingCompany, projectManagerZalo: text })}
                    placeholder="Enter PM Zalo ID"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Status</Text>
                  <View style={styles.roleOptions}>
                    {['active', 'pending'].map((status) => (
                      <TouchableOpacity
                        key={status}
                        style={[
                          styles.roleOption,
                          editingCompany.status === status && styles.roleOptionActive,
                        ]}
                        onPress={() => setEditingCompany({ ...editingCompany, status: status as 'active' | 'pending' })}
                      >
                        <Text
                          style={[
                            styles.roleOptionText,
                            editingCompany.status === status && styles.roleOptionTextActive,
                          ]}
                        >
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </ScrollView>
            )}

            <View style={styles.modalFooter}>
              <Button
                title="Cancel"
                onPress={() => {
                  setShowEditCompanyModal(false);
                  setEditingCompany(null);
                }}
                variant="outline"
                style={{ flex: 1 }}
              />
              <Button
                title="Save Changes"
                onPress={handleEditCompany}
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
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: Colors.primary,
  },
  searchContainer: {
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  list: {
    gap: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  card: {
    gap: Spacing.md,
  },
  cardHeader: {
    gap: Spacing.sm,
  },
  cardTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  companyTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  companyLogo: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  companyLogoPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: Colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600' as const,
    textTransform: 'capitalize' as const,
  },
  cardInfo: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  infoLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    minWidth: 70,
  },
  infoValue: {
    flex: 1,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.sm,
    flexWrap: 'wrap',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  approveButton: {
    borderColor: Colors.success,
    backgroundColor: `${Colors.success}10`,
  },
  rejectButton: {
    borderColor: Colors.danger,
    backgroundColor: `${Colors.danger}10`,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600' as const,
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
    maxHeight: 400,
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
  hint: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  roleOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  roleOption: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.outline,
    backgroundColor: Colors.surface,
  },
  roleOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  roleOptionText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  roleOptionTextActive: {
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  sectionDivider: {
    marginVertical: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    backgroundColor: `${Colors.primary}05`,
  },
  uploadButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  logoPreviewContainer: {
    position: 'relative',
    alignSelf: 'flex-start',
    marginBottom: Spacing.md,
  },
  logoPreview: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: Colors.muted,
  },
  removeLogoButton: {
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
});

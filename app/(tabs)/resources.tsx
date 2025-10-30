import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { Users, Truck, Plus, X, ChevronDown } from 'lucide-react-native';
import { useApp } from '@/contexts/AppContext';
import { MOCK_COMPANIES } from '@/utils/mockData';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Header from '@/components/Header';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import { useLanguage } from '@/contexts/LanguageContext';

type TabType = 'labor' | 'equipment';

type LaborResource = {
  id: string;
  name: string;
  companyId: string;
  companyName: string;
  contact: string;
  contactName: string;
  contactPhone: string;
  buildingId: string;
  buildingName: string;
  floorId: string;
  floorName: string;
  notes: string;
  status: 'available' | 'busy';
};

type EquipmentResource = {
  id: string;
  name: string;
  type: string;
  status: 'available' | 'in_use' | 'maintenance';
  operator: string;
};

export default function ResourcesScreen() {
  const { buildings } = useApp();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabType>('labor');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCompanyPicker, setShowCompanyPicker] = useState(false);
  const [showContactPicker, setShowContactPicker] = useState(false);
  const [showBuildingPicker, setShowBuildingPicker] = useState(false);
  const [showFloorPicker, setShowFloorPicker] = useState(false);
  
  const [laborFormData, setLaborFormData] = useState({
    name: '',
    companyId: '',
    contactName: '',
    contactPhone: '',
    buildingId: '',
    floorId: '',
    notes: '',
    status: 'available' as 'available' | 'busy',
  });

  const [equipmentFormData, setEquipmentFormData] = useState({
    name: '',
    type: '',
    operator: '',
    status: 'available' as 'available' | 'in_use' | 'maintenance',
  });

  const mockContacts = [
    { id: 'cnt1', name: 'John Smith', phone: '+1 234-567-8901', companyId: 'comp2' },
    { id: 'cnt2', name: 'Mike Johnson', phone: '+1 234-567-8902', companyId: 'comp2' },
    { id: 'cnt3', name: 'Sarah Williams', phone: '+1 234-567-8903', companyId: 'comp3' },
    { id: 'cnt4', name: 'Bob Brown', phone: '+1 234-567-8904', companyId: 'comp3' },
  ];

  const mockLabor: LaborResource[] = [
    {
      id: '1',
      name: 'John Smith',
      companyId: 'comp2',
      companyName: 'ABC Construction',
      contact: 'John Smith',
      contactName: 'John Smith',
      contactPhone: '+1 234-567-8901',
      buildingId: 'bld1',
      buildingName: 'Building A',
      floorId: 'flr1',
      floorName: 'Ground Floor',
      notes: 'Lead electrician for the project',
      status: 'available',
    },
    {
      id: '2',
      name: 'Mike Johnson',
      companyId: 'comp2',
      companyName: 'ABC Construction',
      contact: 'Mike Johnson',
      contactName: 'Mike Johnson',
      contactPhone: '+1 234-567-8902',
      buildingId: 'bld1',
      buildingName: 'Building A',
      floorId: 'flr2',
      floorName: '1st Floor',
      notes: 'Plumbing specialist',
      status: 'busy',
    },
    {
      id: '3',
      name: 'Sarah Williams',
      companyId: 'comp3',
      companyName: 'XYZ Electrical',
      contact: 'Sarah Williams',
      contactName: 'Sarah Williams',
      contactPhone: '+1 234-567-8903',
      buildingId: 'bld2',
      buildingName: 'Building B',
      floorId: 'flr3',
      floorName: 'Ground Floor',
      notes: 'Carpentry work',
      status: 'available',
    },
  ];

  const mockEquipment: EquipmentResource[] = [
    {
      id: '1',
      name: 'Excavator #3',
      type: 'Excavator',
      status: 'in_use',
      operator: 'Tom Brown',
    },
    {
      id: '2',
      name: 'Crane A1',
      type: 'Crane',
      status: 'available',
      operator: 'N/A',
    },
    {
      id: '3',
      name: 'Concrete Mixer #2',
      type: 'Mixer',
      status: 'maintenance',
      operator: 'N/A',
    },
  ];

  const [labor] = useState(mockLabor);
  const [equipment] = useState(mockEquipment);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return Colors.success;
      case 'busy':
      case 'in_use':
        return Colors.warning;
      case 'maintenance':
        return Colors.danger;
      default:
        return Colors.textSecondary;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'available':
        return t.common.available;
      case 'busy':
        return t.common.busy;
      case 'in_use':
        return t.common.inUse;
      case 'maintenance':
        return t.common.maintenance;
      default:
        return status;
    }
  };

  const handleCreateResource = () => {
    setShowCreateModal(true);
  };

  const handleCloseCreate = () => {
    setShowCreateModal(false);
    setLaborFormData({
      name: '',
      companyId: '',
      contactName: '',
      contactPhone: '',
      buildingId: '',
      floorId: '',
      notes: '',
      status: 'available',
    });
    setEquipmentFormData({
      name: '',
      type: '',
      operator: '',
      status: 'available',
    });
  };

  const handleSaveResource = () => {
    if (activeTab === 'labor') {
      if (!laborFormData.name || !laborFormData.companyId || !laborFormData.contactName || !laborFormData.buildingId || !laborFormData.floorId) {
        Alert.alert(t.common.error, t.resources.fillAllFields);
        return;
      }
      Alert.alert(t.common.success, t.resources.addLabor);
    } else {
      if (!equipmentFormData.name || !equipmentFormData.type) {
        Alert.alert(t.common.error, t.resources.fillAllFields);
        return;
      }
      Alert.alert(t.common.success, t.resources.addEquipment);
    }
    handleCloseCreate();
  };

  return (
    <View style={styles.container}>
      <Header title={t.resources.resourceManagement} />
      
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'labor' && styles.tabActive]}
          onPress={() => setActiveTab('labor')}
          testID="tab-labor"
        >
          <Users size={20} color={activeTab === 'labor' ? Colors.primary : Colors.textSecondary} />
          <Text style={[styles.tabText, activeTab === 'labor' && styles.tabTextActive]}>
            {t.resources.labor}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'equipment' && styles.tabActive]}
          onPress={() => setActiveTab('equipment')}
          testID="tab-equipment"
        >
          <Truck size={20} color={activeTab === 'equipment' ? Colors.primary : Colors.textSecondary} />
          <Text style={[styles.tabText, activeTab === 'equipment' && styles.tabTextActive]}>
            {t.resources.equipment}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <View style={styles.toolbar}>
          <Button
            title={activeTab === 'labor' ? t.resources.addLabor : t.resources.addEquipment}
            onPress={handleCreateResource}
            icon={<Plus size={20} color={Colors.surface} />}
          />
        </View>

        {activeTab === 'labor' ? (
          <View style={styles.resourcesList}>
            {labor.map((item) => (
              <Card key={item.id} style={styles.resourceCard} testID={`labor-${item.id}`}>
                <View style={styles.resourceHeader}>
                  <Text style={styles.resourceName}>{item.name}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item.status)}20` }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                      {getStatusLabel(item.status)}
                    </Text>
                  </View>
                </View>
                <View style={styles.resourceInfo}>
                  <Text style={styles.infoLabel}>{t.resources.company}</Text>
                  <Text style={styles.infoValue}>{item.companyName}</Text>
                </View>
                <View style={styles.resourceInfo}>
                  <Text style={styles.infoLabel}>{t.common.location}</Text>
                  <Text style={styles.infoValue}>{`${item.buildingName} / ${item.floorName}`}</Text>
                </View>
                <View style={styles.resourceInfo}>
                  <Text style={styles.infoLabel}>{t.resources.contact}</Text>
                  <Text style={styles.infoValue}>{`${item.contactName} - ${item.contactPhone}`}</Text>
                </View>
                {item.notes && (
                  <View style={styles.resourceInfo}>
                    <Text style={styles.infoLabel}>{t.common.notes}</Text>
                    <Text style={styles.infoValue}>{item.notes}</Text>
                  </View>
                )}
              </Card>
            ))}
          </View>
        ) : (
          <View style={styles.resourcesList}>
            {equipment.map((item) => (
              <Card key={item.id} style={styles.resourceCard} testID={`equipment-${item.id}`}>
                <View style={styles.resourceHeader}>
                  <Text style={styles.resourceName}>{item.name}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item.status)}20` }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                      {getStatusLabel(item.status)}
                    </Text>
                  </View>
                </View>
                <View style={styles.resourceInfo}>
                  <Text style={styles.infoLabel}>{t.resources.type}</Text>
                  <Text style={styles.infoValue}>{item.type}</Text>
                </View>
                <View style={styles.resourceInfo}>
                  <Text style={styles.infoLabel}>{t.resources.operator}</Text>
                  <Text style={styles.infoValue}>{item.operator}</Text>
                </View>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={showCreateModal}
        animationType="slide"
        onRequestClose={handleCloseCreate}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {activeTab === 'labor' ? t.resources.addLaborResource : t.resources.addEquipmentResource}
            </Text>
            <Pressable onPress={handleCloseCreate} testID="close-create">
              <X size={24} color={Colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView style={styles.modalContent}>
            {activeTab === 'labor' ? (
              <>
                <Card style={styles.formSection}>
                  <Text style={styles.formLabel}>{t.resources.name} *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder={t.resources.workerName}
                    placeholderTextColor={Colors.textSecondary}
                    value={laborFormData.name}
                    onChangeText={(text) => setLaborFormData(prev => ({ ...prev, name: text }))}
                  />
                </Card>

                <Card style={styles.formSection}>
                  <Text style={styles.formLabel}>{t.resources.company} *</Text>
                  <Pressable
                    style={styles.pickerButton}
                    onPress={() => setShowCompanyPicker(true)}
                  >
                    <Text style={styles.pickerButtonText}>
                      {MOCK_COMPANIES.find(c => c.id === laborFormData.companyId)?.name || t.resources.selectCompany}
                    </Text>
                    <ChevronDown size={20} color={Colors.textSecondary} />
                  </Pressable>
                </Card>

                {laborFormData.companyId && (
                  <Card style={styles.formSection}>
                    <Text style={styles.formLabel}>{t.resources.contact} *</Text>
                    <Pressable
                      style={styles.pickerButton}
                      onPress={() => setShowContactPicker(true)}
                    >
                      <Text style={styles.pickerButtonText}>
                        {laborFormData.contactName ? `${laborFormData.contactName} - ${laborFormData.contactPhone}` : t.resources.selectContact}
                      </Text>
                      <ChevronDown size={20} color={Colors.textSecondary} />
                    </Pressable>
                  </Card>
                )}

                <Card style={styles.formSection}>
                  <Text style={styles.formLabel}>{t.resources.building} *</Text>
                  <Pressable
                    style={styles.pickerButton}
                    onPress={() => setShowBuildingPicker(true)}
                  >
                    <Text style={styles.pickerButtonText}>
                      {buildings.find(b => b.id === laborFormData.buildingId)?.name || t.resources.selectBuilding}
                    </Text>
                    <ChevronDown size={20} color={Colors.textSecondary} />
                  </Pressable>
                </Card>

                {laborFormData.buildingId && (
                  <Card style={styles.formSection}>
                    <Text style={styles.formLabel}>{t.resources.floor} *</Text>
                    <Pressable
                      style={styles.pickerButton}
                      onPress={() => setShowFloorPicker(true)}
                    >
                      <Text style={styles.pickerButtonText}>
                        {buildings.find(b => b.id === laborFormData.buildingId)?.floors.find(f => f.id === laborFormData.floorId)?.name || t.resources.selectFloor}
                      </Text>
                      <ChevronDown size={20} color={Colors.textSecondary} />
                    </Pressable>
                  </Card>
                )}

                <Card style={styles.formSection}>
                  <Text style={styles.formLabel}>{t.common.notes}</Text>
                  <TextInput
                    style={[styles.formInput, styles.textArea]}
                    placeholder={t.resources.additionalNotes}
                    placeholderTextColor={Colors.textSecondary}
                    multiline
                    numberOfLines={4}
                    value={laborFormData.notes}
                    onChangeText={(text) => setLaborFormData(prev => ({ ...prev, notes: text }))}
                  />
                </Card>

                <Card style={styles.formSection}>
                  <Text style={styles.formLabel}>{t.common.status}</Text>
                  <View style={styles.statusButtons}>
                    {(['available', 'busy'] as const).map((status) => (
                      <Pressable
                        key={status}
                        style={[
                          styles.statusButton,
                          laborFormData.status === status && styles.statusButtonActive,
                          { borderColor: getStatusColor(status) },
                        ]}
                        onPress={() => setLaborFormData(prev => ({ ...prev, status }))}
                      >
                        <Text
                          style={[
                            styles.statusButtonText,
                            laborFormData.status === status && { color: getStatusColor(status) },
                          ]}
                        >
                          {getStatusLabel(status)}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </Card>
              </>
            ) : (
              <>
                <Card style={styles.formSection}>
                  <Text style={styles.formLabel}>{t.resources.equipmentName} *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder={t.resources.equipmentName}
                    placeholderTextColor={Colors.textSecondary}
                    value={equipmentFormData.name}
                    onChangeText={(text) => setEquipmentFormData(prev => ({ ...prev, name: text }))}
                  />
                </Card>

                <Card style={styles.formSection}>
                  <Text style={styles.formLabel}>{t.resources.type} *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder={t.resources.type}
                    placeholderTextColor={Colors.textSecondary}
                    value={equipmentFormData.type}
                    onChangeText={(text) => setEquipmentFormData(prev => ({ ...prev, type: text }))}
                  />
                </Card>

                <Card style={styles.formSection}>
                  <Text style={styles.formLabel}>{t.resources.operator}</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder={t.resources.operator}
                    placeholderTextColor={Colors.textSecondary}
                    value={equipmentFormData.operator}
                    onChangeText={(text) => setEquipmentFormData(prev => ({ ...prev, operator: text }))}
                  />
                </Card>

                <Card style={styles.formSection}>
                  <Text style={styles.formLabel}>{t.common.status}</Text>
                  <View style={styles.statusButtons}>
                    {(['available', 'in_use', 'maintenance'] as const).map((status) => (
                      <Pressable
                        key={status}
                        style={[
                          styles.statusButton,
                          equipmentFormData.status === status && styles.statusButtonActive,
                          { borderColor: getStatusColor(status) },
                        ]}
                        onPress={() => setEquipmentFormData(prev => ({ ...prev, status }))}
                      >
                        <Text
                          style={[
                            styles.statusButtonText,
                            equipmentFormData.status === status && { color: getStatusColor(status) },
                          ]}
                        >
                          {getStatusLabel(status)}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </Card>
              </>
            )}
          </ScrollView>

          <View style={styles.modalFooter}>
            <View style={styles.footerButton}>
              <Button
                title={t.common.cancel}
                onPress={handleCloseCreate}
                variant="outline"
                fullWidth
              />
            </View>
            <View style={styles.footerButton}>
              <Button
                title={t.common.save}
                onPress={handleSaveResource}
                fullWidth
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showCompanyPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCompanyPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowCompanyPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.resources.selectCompany}</Text>
            <ScrollView>
              {MOCK_COMPANIES.filter(c => c.type === 'contractor').map(company => (
                <Pressable
                  key={company.id}
                  style={styles.pickerItem}
                  onPress={() => {
                    setLaborFormData(prev => ({ ...prev, companyId: company.id, contactName: '', contactPhone: '' }));
                    setShowCompanyPicker(false);
                  }}
                >
                  <Text style={styles.pickerItemText}>{company.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={showContactPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowContactPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowContactPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.resources.selectContact}</Text>
            <ScrollView>
              {mockContacts.filter(c => c.companyId === laborFormData.companyId).map(contact => (
                <Pressable
                  key={contact.id}
                  style={styles.pickerItem}
                  onPress={() => {
                    setLaborFormData(prev => ({ ...prev, contactName: contact.name, contactPhone: contact.phone }));
                    setShowContactPicker(false);
                  }}
                >
                  <Text style={styles.pickerItemText}>{`${contact.name} - ${contact.phone}`}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={showBuildingPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowBuildingPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowBuildingPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.resources.selectBuilding}</Text>
            <ScrollView>
              {buildings.map(building => (
                <Pressable
                  key={building.id}
                  style={styles.pickerItem}
                  onPress={() => {
                    setLaborFormData(prev => ({ ...prev, buildingId: building.id, floorId: '' }));
                    setShowBuildingPicker(false);
                  }}
                >
                  <Text style={styles.pickerItemText}>{building.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={showFloorPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFloorPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowFloorPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.resources.selectFloor}</Text>
            <ScrollView>
              {buildings.find(b => b.id === laborFormData.buildingId)?.floors.map(floor => (
                <Pressable
                  key={floor.id}
                  style={styles.pickerItem}
                  onPress={() => {
                    setLaborFormData(prev => ({ ...prev, floorId: floor.id }));
                    setShowFloorPicker(false);
                  }}
                >
                  <Text style={styles.pickerItemText}>{floor.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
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
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  toolbar: {
    marginBottom: Spacing.lg,
  },
  resourcesList: {
    gap: Spacing.lg,
  },
  resourceCard: {
    gap: Spacing.md,
  },
  resourceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resourceName: {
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
  resourceInfo: {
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
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  modalContent: {
    flex: 1,
    padding: Spacing.lg,
  },
  formSection: {
    marginBottom: Spacing.lg,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  formInput: {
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
    height: 100,
    paddingTop: Spacing.md,
    textAlignVertical: 'top',
  },
  pickerButton: {
    height: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
  },
  pickerButtonText: {
    fontSize: 14,
    color: Colors.textPrimary,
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
  pickerTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  pickerItem: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  pickerItemText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  statusButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  statusButton: {
    flex: 1,
    minWidth: 100,
    paddingVertical: Spacing.md,
    borderWidth: 2,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  statusButtonActive: {
    backgroundColor: Colors.muted,
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
    textTransform: 'capitalize' as const,
  },
  modalFooter: {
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

import { useState, useMemo } from 'react';
import { Alert, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import QRCode from 'react-native-qrcode-svg';
import { Printer, X, ChevronDown } from 'lucide-react-native';
import Button from '@/components/Button';
import Card from '@/components/Card';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

type PageSize = 'A4' | 'A3';

export default function QRCodesScreen() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { selectedProject, buildings } = useApp();
  const [selectedBuilding, setSelectedBuilding] = useState<string>('all');
  const [selectedFloor, setSelectedFloor] = useState<string>('all');
  const [selectedRoom, setSelectedRoom] = useState<string>('all');
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [pageSize, setPageSize] = useState<PageSize>('A4');

  const filteredQRCodes = useMemo(() => {
    const codes: { id: string; label: string; value: string; buildingId: string; buildingName: string; floorId: string; floorName: string; roomId: string; roomName: string }[] = [];

    buildings.forEach((building) => {
      if (selectedBuilding !== 'all' && building.id !== selectedBuilding) return;

      building.floors.forEach((floor) => {
        if (selectedFloor !== 'all' && floor.id !== selectedFloor) return;

        floor.rooms.forEach((room) => {
          if (selectedRoom !== 'all' && room.id !== selectedRoom) return;

          const qrData = JSON.stringify({
            projectId: selectedProject?.id || '',
            projectName: selectedProject?.name || '',
            buildingId: building.id,
            buildingName: building.name,
            floorId: floor.id,
            floorName: floor.name,
            roomId: room.id,
            roomName: room.name,
            roomType: room.type,
          });

          codes.push({
            id: `${building.id}-${floor.id}-${room.id}`,
            label: `${building.name} / ${floor.name} / ${room.name}`,
            value: qrData,
            buildingId: building.id,
            buildingName: building.name,
            floorId: floor.id,
            floorName: floor.name,
            roomId: room.id,
            roomName: room.name,
          });
        });
      });
    });

    return codes;
  }, [buildings, selectedBuilding, selectedFloor, selectedRoom, selectedProject]);

  const availableFloors = useMemo(() => {
    if (selectedBuilding === 'all') return [];
    const building = buildings.find(b => b.id === selectedBuilding);
    return building?.floors || [];
  }, [buildings, selectedBuilding]);

  const availableRooms = useMemo(() => {
    if (selectedBuilding === 'all' || selectedFloor === 'all') return [];
    const building = buildings.find(b => b.id === selectedBuilding);
    const floor = building?.floors.find(f => f.id === selectedFloor);
    return floor?.rooms || [];
  }, [buildings, selectedBuilding, selectedFloor]);

  const handlePrintPDF = () => {
    if (filteredQRCodes.length === 0) {
      Alert.alert('No QR Codes', 'No QR codes match the current filter.');
      return;
    }
    setShowPrintModal(true);
  };

  const generatePDF = async () => {
    console.log(`Generating PDF with ${filteredQRCodes.length} QR codes`);
    console.log(`Page size: ${pageSize}`);
    console.log(`Project: ${selectedProject?.name}`);
    
    if (Platform.OS === 'web') {
      Alert.alert(
        'PDF Generation',
        `Would generate ${filteredQRCodes.length} QR codes on ${pageSize} paper.\n\nIn production, this would create a downloadable PDF file.`
      );
    } else {
      Alert.alert(
        'PDF Generation',
        `Preparing ${filteredQRCodes.length} QR codes for printing on ${pageSize} paper...`
      );
    }
    
    setShowPrintModal(false);
  };

  const codesPerPage = pageSize === 'A4' ? 6 : 12;

  if (!user || (user.role !== 'superuser' && user.role !== 'admin' && user.role !== 'engineer')) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: t.navigation.qrCodes, headerShown: true }} />
        <View style={styles.accessDenied}>
          <Text style={styles.accessDeniedText}>{t.qrCodes.accessDenied}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: t.qrCodes.qrCodeGenerator, headerShown: true }} />
      
      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <Card style={styles.headerCard}>
          <Text style={styles.headerTitle}>{t.qrCodes.qrCodeGenerator}</Text>
          <Text style={styles.headerDescription}>
            {t.qrCodes.description}
          </Text>
        </Card>

        <Card style={styles.filtersCard}>
          <Text style={styles.sectionTitle}>{t.qrCodes.filterByBuildingFloorRoom}</Text>
          
          <View style={styles.filterRow}>
            <View style={styles.filterItem}>
              <Text style={styles.filterLabel}>{t.project.building}</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={selectedBuilding}
                  onValueChange={(value: string) => {
                    setSelectedBuilding(value);
                    setSelectedFloor('all');
                    setSelectedRoom('all');
                  }}
                  style={styles.picker}
                >
                  <Picker.Item label={t.qrCodes.allBuildings} value="all" />
                  {buildings.map((building) => (
                    <Picker.Item key={building.id} label={building.name} value={building.id} />
                  ))}
                </Picker>
                <ChevronDown size={20} color={Colors.textSecondary} style={styles.pickerIcon} />
              </View>
            </View>

            <View style={styles.filterItem}>
              <Text style={styles.filterLabel}>{t.project.floor}</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={selectedFloor}
                  onValueChange={(value: string) => {
                    setSelectedFloor(value);
                    setSelectedRoom('all');
                  }}
                  style={styles.picker}
                  enabled={selectedBuilding !== 'all'}
                >
                  <Picker.Item label={t.qrCodes.allFloors} value="all" />
                  {availableFloors.map((floor) => (
                    <Picker.Item key={floor.id} label={floor.name} value={floor.id} />
                  ))}
                </Picker>
                <ChevronDown size={20} color={Colors.textSecondary} style={styles.pickerIcon} />
              </View>
            </View>

            <View style={styles.filterItem}>
              <Text style={styles.filterLabel}>{t.project.room}</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={selectedRoom}
                  onValueChange={setSelectedRoom}
                  style={styles.picker}
                  enabled={selectedBuilding !== 'all' && selectedFloor !== 'all'}
                >
                  <Picker.Item label={t.qrCodes.allRooms} value="all" />
                  {availableRooms.map((room) => (
                    <Picker.Item key={room.id} label={room.name} value={room.id} />
                  ))}
                </Picker>
                <ChevronDown size={20} color={Colors.textSecondary} style={styles.pickerIcon} />
              </View>
            </View>
          </View>

          <View style={styles.filterSummary}>
            <Text style={styles.filterSummaryText}>
              {t.qrCodes.showing} {filteredQRCodes.length} QR code{filteredQRCodes.length !== 1 ? 's' : ''}
            </Text>
            <Button
              title={t.qrCodes.printFilteredCodes}
              onPress={handlePrintPDF}
              icon={<Printer size={18} color={Colors.surface} />}
              disabled={filteredQRCodes.length === 0}
            />
          </View>
        </Card>

        <Card style={styles.qrGrid}>
          <Text style={styles.sectionTitle}>{t.qrCodes.qrCodesPreview}</Text>
          {filteredQRCodes.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>{t.qrCodes.noRooms}</Text>
              <Text style={styles.emptyStateSubtext}>{t.qrCodes.adjustFilters}</Text>
            </View>
          ) : (
            <View style={styles.grid}>
              {filteredQRCodes.map((qrCode) => (
                <View key={qrCode.id} style={styles.qrCodeCard}>
                  <View style={styles.qrCodeContainer}>
                    <QRCode
                      value={qrCode.value}
                      size={140}
                      backgroundColor={Colors.surface}
                      color={Colors.textPrimary}
                    />
                  </View>
                  <View style={styles.qrCodeInfo}>
                    <Text style={styles.qrCodeLabel}>{qrCode.buildingName}</Text>
                    <Text style={styles.qrCodeSublabel}>{qrCode.floorName} / {qrCode.roomName}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </Card>
      </ScrollView>

      <Modal visible={showPrintModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.qrCodes.printQRCodes}</Text>
              <Pressable onPress={() => setShowPrintModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </Pressable>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.modalDescription}>
                {t.qrCodes.selectPaperSize} {filteredQRCodes.length} QR code{filteredQRCodes.length !== 1 ? 's' : ''}.
              </Text>

              <View style={styles.sizeOptions}>
                <Pressable
                  style={[
                    styles.sizeOption,
                    pageSize === 'A4' && styles.sizeOptionActive,
                  ]}
                  onPress={() => setPageSize('A4')}
                >
                  <View style={styles.sizeOptionHeader}>
                    <Text style={[
                      styles.sizeOptionTitle,
                      pageSize === 'A4' && styles.sizeOptionTitleActive,
                    ]}>{t.qrCodes.a4Paper}</Text>
                    <View style={[
                      styles.radio,
                      pageSize === 'A4' && styles.radioSelected,
                    ]} />
                  </View>
                  <Text style={styles.sizeOptionDescription}>
                    210 × 297 mm • {codesPerPage} {t.qrCodes.codesPerPage}
                  </Text>
                  <Text style={styles.sizeOptionPages}>
                    ≈ {Math.ceil(filteredQRCodes.length / 6)} {Math.ceil(filteredQRCodes.length / 6) !== 1 ? t.qrCodes.pages : t.qrCodes.page}
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.sizeOption,
                    pageSize === 'A3' && styles.sizeOptionActive,
                  ]}
                  onPress={() => setPageSize('A3')}
                >
                  <View style={styles.sizeOptionHeader}>
                    <Text style={[
                      styles.sizeOptionTitle,
                      pageSize === 'A3' && styles.sizeOptionTitleActive,
                    ]}>{t.qrCodes.a3Paper}</Text>
                    <View style={[
                      styles.radio,
                      pageSize === 'A3' && styles.radioSelected,
                    ]} />
                  </View>
                  <Text style={styles.sizeOptionDescription}>
                    297 × 420 mm • {12} {t.qrCodes.codesPerPage}
                  </Text>
                  <Text style={styles.sizeOptionPages}>
                    ≈ {Math.ceil(filteredQRCodes.length / 12)} {Math.ceil(filteredQRCodes.length / 12) !== 1 ? t.qrCodes.pages : t.qrCodes.page}
                  </Text>
                </Pressable>
              </View>

              <View style={styles.infoBox}>
                <Text style={styles.infoBoxText}>
                  💡 QR codes will be arranged in a grid format with labels for easy identification.
                </Text>
              </View>
            </View>

            <View style={styles.modalFooter}>
              <Button
                title={t.common.cancel}
                onPress={() => setShowPrintModal(false)}
                variant="outline"
                style={{ flex: 1 }}
              />
              <Button
                title={t.qrCodes.generatePDF}
                onPress={generatePDF}
                icon={<Printer size={18} color={Colors.surface} />}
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
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  headerCard: {
    marginBottom: Spacing.lg,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  headerDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  filtersCard: {
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  filterRow: {
    gap: Spacing.md,
  },
  filterItem: {
    gap: Spacing.xs,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  pickerWrapper: {
    position: 'relative',
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  pickerIcon: {
    position: 'absolute',
    right: Spacing.md,
    top: 15,
    pointerEvents: 'none',
  },
  filterSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  filterSummaryText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  qrGrid: {
    gap: Spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
  },
  qrCodeCard: {
    width: '48%',
    minWidth: 180,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.outline,
    alignItems: 'center',
    gap: Spacing.md,
  },
  qrCodeContainer: {
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: 8,
  },
  qrCodeInfo: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  qrCodeLabel: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  qrCodeSublabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  emptyState: {
    paddingVertical: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  accessDeniedText: {
    fontSize: 18,
    color: Colors.danger,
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
    maxWidth: 500,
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
    gap: Spacing.lg,
  },
  modalDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  sizeOptions: {
    gap: Spacing.md,
  },
  sizeOption: {
    padding: Spacing.lg,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.outline,
    backgroundColor: Colors.surface,
    gap: Spacing.sm,
  },
  sizeOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  sizeOptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sizeOptionTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.textPrimary,
  },
  sizeOptionTitleActive: {
    color: Colors.primary,
  },
  sizeOptionDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  sizeOptionPages: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontStyle: 'italic' as const,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.outline,
  },
  radioSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  infoBox: {
    padding: Spacing.md,
    backgroundColor: `${Colors.info}15`,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: Colors.info,
  },
  infoBoxText: {
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
});

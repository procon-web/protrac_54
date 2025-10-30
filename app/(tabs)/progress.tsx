import { Modal, Pressable, ScrollView, StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import { useState, useEffect, useMemo, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronDown, ChevronUp, X, Image as ImageIcon, FileText } from 'lucide-react-native';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Header from '@/components/Header';
import Slider from '@/components/Slider';
import RoomPhotosModal from '@/components/RoomPhotosModal';
import RoomDocumentsModal from '@/components/RoomDocumentsModal';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import { useApp } from '@/contexts/AppContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Room } from '@/types';

export default function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const { buildings, tradeCategories, roomTypeTradeConfig } = useApp();
  const { t } = useLanguage();
  const [selectedBuilding, setSelectedBuilding] = useState(buildings[0]);
  const [selectedFloor, setSelectedFloor] = useState(buildings[0]?.floors[0]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [showBuildingPicker, setShowBuildingPicker] = useState(false);
  const [showFloorPicker, setShowFloorPicker] = useState(false);
  const [activeCategory, setActiveCategory] = useState('');
  const [tradeProgress, setTradeProgress] = useState<Record<string, number>>({});
  const [roomsProgress, setRoomsProgress] = useState<Record<string, number>>({});
  const [showPhotosModal, setShowPhotosModal] = useState(false);
  const [showDocumentsModal, setShowDocumentsModal] = useState(false);

  useEffect(() => {
    loadProgressData();
  }, []);

  const loadProgressData = async () => {
    try {
      const stored = await AsyncStorage.getItem('rooms_progress');
      if (stored) {
        setRoomsProgress(JSON.parse(stored));
        console.log('Loaded progress data from storage');
      }
    } catch (error) {
      console.error('Error loading progress data:', error);
    }
  };

  const saveProgressData = async (progressData: Record<string, number>) => {
    try {
      await AsyncStorage.setItem('rooms_progress', JSON.stringify(progressData));
      console.log('Progress data saved to storage');
    } catch (error) {
      console.error('Error saving progress data:', error);
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress < 40) return Colors.danger;
    if (progress < 70) return Colors.warning;
    if (progress < 100) return Colors.info;
    return Colors.success;
  };

  const getRoomTrades = useCallback((room: Room) => {
    const config = roomTypeTradeConfig[room.type];
    
    if (config && config.length > 0) {
      const uniqueTradesMap = new Map<string, typeof room.trades[0]>();
      
      config
        .filter(configTrade => configTrade.visible)
        .forEach(configTrade => {
          if (!uniqueTradesMap.has(configTrade.tradeId)) {
            const existingTrade = room.trades.find(t => t.tradeId === configTrade.tradeId);
            
            if (existingTrade) {
              uniqueTradesMap.set(configTrade.tradeId, existingTrade);
            } else {
              const division = tradeCategories.find(d => d.id === configTrade.divisionId);
              uniqueTradesMap.set(configTrade.tradeId, {
                tradeId: configTrade.tradeId,
                tradeCode: configTrade.code,
                tradeName: configTrade.title,
                categoryId: configTrade.categoryId,
                categoryCode: configTrade.code,
                categoryName: configTrade.title,
                divisionId: configTrade.divisionId,
                divisionCode: division?.code || '',
                divisionName: division?.title || '',
                progress: 0,
                isNA: false,
              });
            }
          }
        });
      
      return Array.from(uniqueTradesMap.values()).sort((a, b) => {
        const configA = config.find(c => c.tradeId === a.tradeId);
        const configB = config.find(c => c.tradeId === b.tradeId);
        const orderA = configA?.displayOrder ?? 999;
        const orderB = configB?.displayOrder ?? 999;
        return orderA - orderB;
      });
    }
    
    return room.trades;
  }, [roomTypeTradeConfig, tradeCategories]);

  const calculateRoomProgress = useCallback((roomId: string) => {
    const room = selectedFloor?.rooms.find(r => r.id === roomId);
    if (!room) return 0;
    
    const roomTrades = getRoomTrades(room);
    const config = roomTypeTradeConfig[room.type];
    
    const visibleTrades = roomTrades.filter(t => {
      if (t.isNA) return false;
      const configTrade = config?.find(c => c.tradeId === t.tradeId);
      return configTrade ? configTrade.visible : true;
    });
    
    if (visibleTrades.length === 0) return 0;
    
    const total = visibleTrades.reduce((sum, trade) => {
      const progress = roomsProgress[`${roomId}_${trade.tradeId}`] ?? trade.progress;
      return sum + progress;
    }, 0);
    
    return Math.round(total / visibleTrades.length);
  }, [selectedFloor, roomsProgress, getRoomTrades, roomTypeTradeConfig]);

  const floorProgress = useMemo(() => {
    if (!selectedFloor) return 0;
    const roomProgresses = selectedFloor.rooms.map(room => calculateRoomProgress(room.id));
    const total = roomProgresses.reduce((sum, progress) => sum + progress, 0);
    return Math.round(total / selectedFloor.rooms.length);
  }, [selectedFloor, calculateRoomProgress]);

  const handleRoomPress = (room: Room) => {
    const roomTrades = getRoomTrades(room);
    const roomWithAllTrades = { ...room, trades: roomTrades };
    setSelectedRoom(roomWithAllTrades);
    const progressMap: Record<string, number> = {};
    roomTrades.forEach(trade => {
      const savedProgress = roomsProgress[`${room.id}_${trade.tradeId}`];
      progressMap[trade.tradeId] = savedProgress ?? trade.progress;
    });
    setTradeProgress(progressMap);
    
    const firstVisibleDivision = tradeCategories.find(division => 
      roomTrades.some(t => t.divisionId === division.id && !t.isNA)
    );
    setActiveCategory(firstVisibleDivision?.id || '');
  };

  const handleCloseModal = () => {
    setSelectedRoom(null);
    setTradeProgress({});
  };

  const handleSaveProgress = async () => {
    if (!selectedRoom) return;
    
    const updatedRoomsProgress = { ...roomsProgress };
    Object.entries(tradeProgress).forEach(([tradeId, progress]) => {
      updatedRoomsProgress[`${selectedRoom.id}_${tradeId}`] = progress;
    });
    setRoomsProgress(updatedRoomsProgress);
    await saveProgressData(updatedRoomsProgress);
    
    console.log('Progress saved for room:', selectedRoom.id, tradeProgress);
    Alert.alert(t.common.success, 'Progress updated successfully');
    handleCloseModal();
  };

  const handleBuildingSelect = (building: typeof buildings[0]) => {
    setSelectedBuilding(building);
    setSelectedFloor(building.floors[0]);
    setShowBuildingPicker(false);
  };

  const handleFloorSelect = (floor: typeof selectedFloor) => {
    setSelectedFloor(floor);
    setShowFloorPicker(false);
  };

  return (
    <View style={styles.container}>
      <Header title={t.progress.progressTracker} showProjectSwitcher={false} />
      
      <ScrollView style={styles.content} contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.selectors}>
          <Pressable
            style={styles.selector}
            onPress={() => setShowBuildingPicker(true)}
            testID="building-selector"
          >
            <View>
              <Text style={styles.selectorLabel}>{t.project.building}</Text>
              <Text style={styles.selectorValue}>{selectedBuilding?.name || t.project.selectBuilding}</Text>
            </View>
            <ChevronDown size={20} color={Colors.textSecondary} />
          </Pressable>

          <Pressable
            style={styles.selector}
            onPress={() => setShowFloorPicker(true)}
            testID="floor-selector"
          >
            <View>
              <Text style={styles.selectorLabel}>{t.project.floor}</Text>
              <Text style={styles.selectorValue}>{selectedFloor?.name || t.project.selectFloor}</Text>
            </View>
            <ChevronDown size={20} color={Colors.textSecondary} />
          </Pressable>
        </View>

        <Card style={styles.progressCard}>
          <Text style={styles.progressLabel}>{t.progress.floorOverallProgress}</Text>
          <View style={styles.progressBarContainer}>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${floorProgress}%`,
                    backgroundColor: getProgressColor(floorProgress),
                  },
                ]}
              />
            </View>
            <Text style={styles.progressText}>{floorProgress}%</Text>
          </View>
        </Card>

        <Text style={styles.sectionTitle}>{t.progress.rooms}</Text>
        <View style={styles.roomsGrid}>
          {selectedFloor?.rooms.map((room) => (
            <Card
              key={room.id}
              style={styles.roomCard}
              onPress={() => handleRoomPress(room)}
              testID={`room-${room.id}`}
            >
              <View style={styles.roomHeader}>
                <Text style={styles.roomName}>{room.name}</Text>
                <Text style={styles.roomType}>{room.type ? (t.progress.roomTypes[room.type.toLowerCase().replace(/\s+/g, '') as keyof typeof t.progress.roomTypes] || room.type) : ''}</Text>
              </View>
              {room.area && (
                <Text style={styles.roomArea}>{room.area} m²</Text>
              )}
              <View style={styles.roomProgressContainer}>
                <View style={styles.roomProgressBg}>
                  <View
                    style={[
                      styles.roomProgressFill,
                      {
                        width: `${calculateRoomProgress(room.id)}%`,
                        backgroundColor: getProgressColor(calculateRoomProgress(room.id)),
                      },
                    ]}
                  />
                </View>
                <Text style={styles.roomProgressText}>{calculateRoomProgress(room.id)}%</Text>
              </View>
            </Card>
          ))}
        </View>
      </ScrollView>

      {/* Building Picker Modal */}
      <Modal
        visible={showBuildingPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowBuildingPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowBuildingPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.project.selectBuilding}</Text>
            {buildings.map(building => (
              <Pressable
                key={building.id}
                style={styles.pickerItem}
                onPress={() => handleBuildingSelect(building)}
              >
                <Text style={styles.pickerItemText}>{building.name}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Floor Picker Modal */}
      <Modal
        visible={showFloorPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFloorPicker(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowFloorPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{t.project.selectFloor}</Text>
            {selectedBuilding?.floors.map(floor => (
              <Pressable
                key={floor.id}
                style={styles.pickerItem}
                onPress={() => handleFloorSelect(floor)}
              >
                <Text style={styles.pickerItemText}>{floor.name}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Room Progress Modal */}
      <Modal
        visible={!!selectedRoom}
        animationType="slide"
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {t.progress.title}: {selectedBuilding?.name} / {selectedFloor?.name} / {selectedRoom?.name}
            </Text>
            <Pressable onPress={handleCloseModal} testID="close-modal" hitSlop={8}>
              <X size={28} color={Colors.textPrimary} />
            </Pressable>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => setShowPhotosModal(true)}
            >
              <ImageIcon size={20} color={Colors.textSecondary} />
              <Text style={styles.actionButtonText}>{t.progress.viewPhotos}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => setShowDocumentsModal(true)}
            >
              <FileText size={20} color={Colors.textSecondary} />
              <Text style={styles.actionButtonText}>{t.progress.viewDocuments}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.categoryTabsContainer}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryTabsContent}
            >
              {(() => {
                if (!selectedRoom) return [];
                
                const roomConfig = roomTypeTradeConfig[selectedRoom.type];
                if (!roomConfig || roomConfig.length === 0) {
                  return tradeCategories
                    .filter(division => selectedRoom.trades.some(t => t.divisionId === division.id && !t.isNA))
                    .map(category => ({
                      id: category.id,
                      title: category.title,
                      displayOrder: 0,
                    }));
                }
                
                const visibleDivisions = new Map<string, { id: string; title: string; displayOrder: number }>();
                roomConfig
                  .filter(trade => trade.visible)
                  .forEach(trade => {
                    if (!visibleDivisions.has(trade.divisionId)) {
                      const division = tradeCategories.find(d => d.id === trade.divisionId);
                      if (division) {
                        visibleDivisions.set(trade.divisionId, {
                          id: division.id,
                          title: division.title,
                          displayOrder: trade.displayOrder,
                        });
                      }
                    } else {
                      const existing = visibleDivisions.get(trade.divisionId)!;
                      if (trade.displayOrder < existing.displayOrder) {
                        existing.displayOrder = trade.displayOrder;
                      }
                    }
                  });
                
                return Array.from(visibleDivisions.values()).sort((a, b) => a.displayOrder - b.displayOrder);
              })().map(category => {
                const categoryKey = category.title.toLowerCase().replace(/\s+/g, '') as keyof typeof t.progress.categories;
                const translatedName = t.progress.categories[categoryKey] || category.title;
                return (
                  <Pressable
                    key={category.id}
                    style={[
                      styles.categoryTab,
                      activeCategory === category.id && styles.categoryTabActive,
                    ]}
                    onPress={() => setActiveCategory(category.id)}
                  >
                    <Text
                      style={[
                        styles.categoryTabText,
                        activeCategory === category.id && styles.categoryTabTextActive,
                      ]}
                    >
                      {translatedName}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <View style={styles.categoryScrollIndicators}>
              <ChevronUp size={16} color={Colors.textSecondary} />
              <ChevronDown size={16} color={Colors.textSecondary} />
            </View>
          </View>

          <View style={styles.overallProgressBar}>
            <View style={styles.overallProgressFill} />
            <View style={styles.overallProgressThumb} />
          </View>

          <ScrollView style={styles.modalContent} contentContainerStyle={styles.modalContentInner}>
            {selectedRoom && selectedRoom.trades
              .filter(roomTrade => roomTrade.divisionId === activeCategory && !roomTrade.isNA)
              .map(roomTrade => {
                console.log('Rendering trade slider:', roomTrade.tradeName, 'Progress:', tradeProgress[roomTrade.tradeId]);
                return (
                  <TradeSlider
                    key={roomTrade.tradeId}
                    trade={{ id: roomTrade.tradeId, name: `${roomTrade.tradeCode} - ${roomTrade.tradeName}` }}
                    progress={tradeProgress[roomTrade.tradeId] || roomTrade.progress}
                    onProgressChange={(value) => {
                      console.log('Progress changed for', roomTrade.tradeName, ':', value);
                      setTradeProgress(prev => ({
                        ...prev,
                        [roomTrade.tradeId]: value,
                      }));
                    }}
                    onChangeEnd={(value) => {
                      console.log('Progress change ended for', roomTrade.tradeName, ':', value);
                    }}
                    getProgressColor={getProgressColor}
                  />
                );
              })}
            {selectedRoom && selectedRoom.trades
              .filter(roomTrade => roomTrade.divisionId === activeCategory && !roomTrade.isNA).length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>{t.progress.noTradesAvailable}</Text>
              </View>
            )}
          </ScrollView>

          <View style={styles.modalFooter}>
            <View style={styles.footerButton}>
              <Button
                title={t.common.cancel}
                onPress={handleCloseModal}
                variant="outline"
                fullWidth
              />
            </View>
            <View style={styles.footerButton}>
              <Button
                title={t.progress.saveProgress}
                onPress={handleSaveProgress}
                fullWidth
              />
            </View>
          </View>
        </View>
      </Modal>

      {selectedRoom && (
        <>
          <RoomPhotosModal
            visible={showPhotosModal}
            onClose={() => setShowPhotosModal(false)}
            roomId={selectedRoom.id}
            roomName={selectedRoom.name}
          />
          <RoomDocumentsModal
            visible={showDocumentsModal}
            onClose={() => setShowDocumentsModal(false)}
            roomType={selectedRoom.type}
            roomName={selectedRoom.name}
          />
        </>
      )}
    </View>
  );
}

type TradeSliderProps = {
  trade: { id: string; name: string };
  progress: number;
  onProgressChange: (value: number) => void;
  onChangeEnd: (value: number) => void;
  getProgressColor: (progress: number) => string;
};

function TradeSlider({ trade, progress, onProgressChange, onChangeEnd, getProgressColor }: TradeSliderProps) {
  const { t } = useLanguage();
  const tradeKey = trade.name.toLowerCase().replace(/\s+/g, '').replace(/-/g, '') as keyof typeof t.progress.trades;
  const translatedTradeName = t.progress.trades[tradeKey] || trade.name;
  
  return (
    <View style={styles.tradeItem}>
      <View style={styles.tradeRow}>
        <Text style={styles.tradeName}>{translatedTradeName}</Text>
        <Text style={styles.tradeProgress}>{progress}%</Text>
      </View>
      <Slider
        value={progress}
        onValueChange={onProgressChange}
        onChangeEnd={onChangeEnd}
        min={0}
        max={100}
        step={1}
        showLabels={false}
        showValueLabel={false}
        getProgressColor={getProgressColor}
        testID={`slider-${trade.id}`}
      />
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
  selectors: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  selector: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  selectorLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  selectorValue: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  progressCard: {
    marginBottom: Spacing.xl,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  progressBarBg: {
    flex: 1,
    height: 24,
    backgroundColor: Colors.muted,
    borderRadius: 12,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 12,
  },
  progressText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    minWidth: 50,
    textAlign: 'right',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  roomsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
  },
  roomCard: {
    flex: 1,
    minWidth: 150,
    maxWidth: '48%',
  },
  roomHeader: {
    marginBottom: Spacing.sm,
  },
  roomName: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  roomType: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  roomArea: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  roomProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  roomProgressBg: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.muted,
    borderRadius: 4,
    overflow: 'hidden',
  },
  roomProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  roomProgressText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    minWidth: 35,
    textAlign: 'right',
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
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    flex: 1,
    marginRight: Spacing.md,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.background,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  actionButtonText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  categoryTabsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  categoryTabsContent: {
    paddingHorizontal: Spacing.md,
  },
  categoryTab: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    marginHorizontal: Spacing.xs,
  },
  categoryTabActive: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  categoryTabText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  categoryTabTextActive: {
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  categoryScrollIndicators: {
    paddingHorizontal: Spacing.sm,
    alignItems: 'center',
  },
  overallProgressBar: {
    height: 32,
    backgroundColor: '#D1D5DB',
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    borderRadius: 16,
    position: 'relative' as const,
    overflow: 'hidden',
  },
  overallProgressFill: {
    position: 'absolute' as const,
    left: 0,
    top: 0,
    bottom: 0,
    width: '0%',
    backgroundColor: Colors.primary,
    borderRadius: 16,
  },
  overallProgressThumb: {
    position: 'absolute' as const,
    left: 0,
    top: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary,
  },
  modalContent: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalContentInner: {
    padding: Spacing.lg,
  },
  tradeItem: {
    marginBottom: Spacing.xl,
  },
  tradeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  tradeName: {
    fontSize: 16,
    fontWeight: '400' as const,
    color: Colors.textPrimary,
  },
  tradeProgress: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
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
  emptyState: {
    padding: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});

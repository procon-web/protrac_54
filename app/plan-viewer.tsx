import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  PanResponder,
  Animated,
  Modal,
  TextInput,
  Platform,
  Alert,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  ZoomIn,
  ZoomOut,
  Save,
  X,
  Pencil,
  Circle,
  Square,
  Type,
  MapPin,
  Link2,
  ArrowRight,
  Ruler,
  Layers,
} from 'lucide-react-native';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import { Plan, PlanMarkup, PlanMarkupType } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import Button from '@/components/Button';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const COLORS = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080', '#000000'];

export default function PlanViewerScreen() {
  const { planId } = useLocalSearchParams();
  const { user } = useAuth();
  const router = useRouter();
  
  const [plan, setPlan] = useState<Plan | null>(null);
  const [scale, setScale] = useState(1);
  const [translateX, setTranslateX] = useState(0);
  const [translateY, setTranslateY] = useState(0);
  const [selectedTool, setSelectedTool] = useState<PlanMarkupType | null>(null);
  const [selectedColor, setSelectedColor] = useState('#FF0000');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [currentMarkup, setCurrentMarkup] = useState<{ x: number; y: number }[]>([]);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [textValue, setTextValue] = useState('');
  const [showLayers, setShowLayers] = useState(false);
  const [visibleMarkups, setVisibleMarkups] = useState<string[]>([]);

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const translateXAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => selectedTool !== null,
      onMoveShouldSetPanResponder: () => selectedTool !== null || scale > 1,
      onPanResponderGrant: (evt) => {
        if (selectedTool) {
          const touch = evt.nativeEvent;
          setCurrentMarkup([{ x: touch.locationX, y: touch.locationY }]);
        }
      },
      onPanResponderMove: (evt, gestureState) => {
        if (selectedTool) {
          const touch = evt.nativeEvent;
          setCurrentMarkup((prev) => [...prev, { x: touch.locationX, y: touch.locationY }]);
        } else if (scale > 1) {
          const newTranslateX = translateX + gestureState.dx / scale;
          const newTranslateY = translateY + gestureState.dy / scale;
          setTranslateX(newTranslateX);
          setTranslateY(newTranslateY);
        }
      },
      onPanResponderRelease: () => {
        if (selectedTool && currentMarkup.length > 0) {
          if (selectedTool === 'text') {
            setShowTextInput(true);
          } else {
            saveMarkup();
          }
        }
      },
    })
  ).current;

  const saveMarkup = useCallback(() => {
    if (!plan || !user || currentMarkup.length === 0) return;

    const newMarkup: PlanMarkup = {
      id: `markup_${Date.now()}`,
      type: selectedTool!,
      color: selectedColor,
      strokeWidth,
      points: currentMarkup,
      createdBy: user.id,
      createdByName: user.name,
      createdAt: new Date().toISOString(),
    };

    setPlan({
      ...plan,
      markups: [...plan.markups, newMarkup],
    });

    setCurrentMarkup([]);
    setSelectedTool(null);
  }, [plan, user, currentMarkup, selectedTool, selectedColor, strokeWidth]);

  const saveTextMarkup = useCallback(() => {
    if (!plan || !user || currentMarkup.length === 0 || !textValue.trim()) return;

    const newMarkup: PlanMarkup = {
      id: `markup_${Date.now()}`,
      type: 'text',
      color: selectedColor,
      strokeWidth: 16,
      points: currentMarkup,
      text: textValue,
      fontSize: 16,
      createdBy: user.id,
      createdByName: user.name,
      createdAt: new Date().toISOString(),
    };

    setPlan({
      ...plan,
      markups: [...plan.markups, newMarkup],
    });

    setCurrentMarkup([]);
    setSelectedTool(null);
    setShowTextInput(false);
    setTextValue('');
  }, [plan, user, currentMarkup, selectedColor, textValue]);

  const handleZoomIn = () => {
    const newScale = Math.min(scale * 1.5, 5);
    setScale(newScale);
  };

  const handleZoomOut = () => {
    const newScale = Math.max(scale / 1.5, 1);
    setScale(newScale);
    if (newScale === 1) {
      setTranslateX(0);
      setTranslateY(0);
    }
  };

  const handleLinkToDefect = () => {
    Alert.alert(
      'Link to Defect/Issue',
      'Select markup to link to a defect or design issue',
      [{ text: 'OK' }]
    );
  };

  const tools: { type: PlanMarkupType; icon: any; label: string }[] = [
    { type: 'pin', icon: MapPin, label: 'Pin' },
    { type: 'arrow', icon: ArrowRight, label: 'Arrow' },
    { type: 'rectangle', icon: Square, label: 'Rectangle' },
    { type: 'circle', icon: Circle, label: 'Circle' },
    { type: 'freehand', icon: Pencil, label: 'Draw' },
    { type: 'text', icon: Type, label: 'Text' },
    { type: 'measurement', icon: Ruler, label: 'Measure' },
  ];

  const renderMarkup = (markup: PlanMarkup) => {
    if (!visibleMarkups.includes(markup.id) && visibleMarkups.length > 0) return null;

    const { type, color, strokeWidth, points, text } = markup;

    if (type === 'pin' && points.length > 0) {
      return (
        <View
          key={markup.id}
          style={[
            styles.pin,
            {
              left: points[0].x * scale + translateX,
              top: points[0].y * scale + translateY,
              backgroundColor: color,
            },
          ]}
        />
      );
    }

    if (type === 'text' && points.length > 0 && text) {
      return (
        <Text
          key={markup.id}
          style={[
            styles.textMarkup,
            {
              left: points[0].x * scale + translateX,
              top: points[0].y * scale + translateY,
              color,
              fontSize: (markup.fontSize || 16) * scale,
            },
          ]}
        >
          {text}
        </Text>
      );
    }

    return null;
  };

  if (!plan) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Plan Viewer' }} />
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Plan not found</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: plan.name,
          headerStyle: { backgroundColor: Colors.background },
          headerRight: () => (
            <View style={styles.headerActions}>
              <TouchableOpacity onPress={() => setShowLayers(true)} style={styles.headerButton}>
                <Layers size={22} color={Colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleLinkToDefect} style={styles.headerButton}>
                <Link2 size={22} color={Colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => Alert.alert('Save', 'Markups saved')} style={styles.headerButton}>
                <Save size={22} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      <View style={styles.viewerContainer} {...panResponder.panHandlers}>
        {Platform.OS === 'web' && plan.fileType === 'pdf' ? (
          <iframe
            src={plan.fileUrl}
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
            }}
          />
        ) : (
          <Animated.View
            style={[
              styles.imageContainer,
              {
                transform: [
                  { scale: scaleAnim },
                  { translateX: translateXAnim },
                  { translateY: translateYAnim },
                ],
              },
            ]}
          >
            <Image
              source={{ uri: plan.fileUrl }}
              style={[styles.planImage, { transform: [{ scale }] }]}
              resizeMode="contain"
            />
            {plan.markups.map(renderMarkup)}
            {currentMarkup.length > 0 && selectedTool && (
              <View style={styles.previewMarkup}>
                {currentMarkup.map((point, index) => (
                  <View
                    key={index}
                    style={[
                      styles.previewPoint,
                      {
                        left: point.x * scale + translateX,
                        top: point.y * scale + translateY,
                        backgroundColor: selectedColor,
                        width: strokeWidth * 2,
                        height: strokeWidth * 2,
                      },
                    ]}
                  />
                ))}
              </View>
            )}
          </Animated.View>
        )}
      </View>

      <View style={styles.toolbar}>
        <View style={styles.toolGroup}>
          <TouchableOpacity onPress={handleZoomOut} style={styles.toolButton}>
            <ZoomOut size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.zoomText}>{Math.round(scale * 100)}%</Text>
          <TouchableOpacity onPress={handleZoomIn} style={styles.toolButton}>
            <ZoomIn size={24} color={Colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.toolScroll}
          contentContainerStyle={styles.toolScrollContent}
        >
          {tools.map((tool) => (
            <TouchableOpacity
              key={tool.type}
              style={[styles.toolButton, selectedTool === tool.type && styles.toolButtonActive]}
              onPress={() => setSelectedTool(selectedTool === tool.type ? null : tool.type)}
            >
              <tool.icon
                size={24}
                color={selectedTool === tool.type ? Colors.primary : Colors.text}
              />
            </TouchableOpacity>
          ))}
        </ScrollView>

        <TouchableOpacity
          style={[styles.colorButton, { backgroundColor: selectedColor }]}
          onPress={() => setShowColorPicker(true)}
        />
      </View>

      <Modal visible={showColorPicker} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowColorPicker(false)}
        >
          <View style={styles.colorPicker}>
            <Text style={styles.colorPickerTitle}>Select Color</Text>
            <View style={styles.colorGrid}>
              {COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    selectedColor === color && styles.colorOptionSelected,
                  ]}
                  onPress={() => {
                    setSelectedColor(color);
                    setShowColorPicker(false);
                  }}
                />
              ))}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal visible={showTextInput} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.textInputModal}>
            <Text style={styles.textInputTitle}>Add Text</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Enter text..."
              placeholderTextColor={Colors.textSecondary}
              value={textValue}
              onChangeText={setTextValue}
              multiline
              autoFocus
            />
            <View style={styles.textInputActions}>
              <Button
                title="Cancel"
                onPress={() => {
                  setShowTextInput(false);
                  setTextValue('');
                  setCurrentMarkup([]);
                  setSelectedTool(null);
                }}
                variant="outline"
                style={styles.textInputButton}
              />
              <Button
                title="Add"
                onPress={saveTextMarkup}
                style={styles.textInputButton}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showLayers} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.layersModal}>
            <View style={styles.layersHeader}>
              <Text style={styles.layersTitle}>Markups</Text>
              <TouchableOpacity onPress={() => setShowLayers(false)}>
                <X size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {plan.markups.map((markup) => (
                <TouchableOpacity
                  key={markup.id}
                  style={styles.layerItem}
                  onPress={() => {
                    setVisibleMarkups((prev) =>
                      prev.includes(markup.id)
                        ? prev.filter((id) => id !== markup.id)
                        : [...prev, markup.id]
                    );
                  }}
                >
                  <View style={[styles.layerColor, { backgroundColor: markup.color }]} />
                  <View style={styles.layerInfo}>
                    <Text style={styles.layerName}>
                      {markup.type.charAt(0).toUpperCase() + markup.type.slice(1)}
                    </Text>
                    <Text style={styles.layerMeta}>
                      {markup.createdByName} • {new Date(markup.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.layerCheckbox,
                      visibleMarkups.includes(markup.id) && styles.layerCheckboxChecked,
                    ]}
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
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
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginRight: Spacing.md,
  },
  headerButton: {
    padding: Spacing.xs,
  },
  viewerContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  planImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT - 200,
  },
  pin: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  textMarkup: {
    position: 'absolute',
    fontWeight: '600' as const,
    textShadowColor: '#000000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  previewMarkup: {
    ...StyleSheet.absoluteFillObject,
  },
  previewPoint: {
    position: 'absolute',
    borderRadius: 100,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.md,
  },
  toolGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  toolScroll: {
    flex: 1,
  },
  toolScrollContent: {
    gap: Spacing.xs,
  },
  toolButton: {
    padding: Spacing.sm,
    borderRadius: 8,
    backgroundColor: Colors.background,
  },
  toolButtonActive: {
    backgroundColor: Colors.primaryLight,
  },
  zoomText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
    minWidth: 50,
    textAlign: 'center',
  },
  colorButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorPicker: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: Spacing.lg,
    minWidth: 300,
  },
  colorPickerTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  colorOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: '#FFFFFF',
  },
  textInputModal: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: Spacing.lg,
    width: '90%',
    maxWidth: 400,
  },
  textInputTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  textInput: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: 16,
    color: Colors.text,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: Spacing.md,
  },
  textInputActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  textInputButton: {
    flex: 1,
  },
  layersModal: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    width: '100%',
    position: 'absolute',
    bottom: 0,
  },
  layersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  layersTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  layerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  layerColor: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: Spacing.md,
  },
  layerInfo: {
    flex: 1,
  },
  layerName: {
    fontSize: 16,
    fontWeight: '500' as const,
    color: Colors.text,
  },
  layerMeta: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  layerCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  layerCheckboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: Colors.textSecondary,
  },
});

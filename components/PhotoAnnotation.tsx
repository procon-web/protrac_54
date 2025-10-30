import { useState, useRef, useCallback } from 'react';
import { 
  View, 
  StyleSheet, 
  Image, 
  Modal, 
  Pressable, 
  Text, 
  TextInput,
  Dimensions,
  PanResponder
} from 'react-native';
import { X, Save, Undo, Pen, Type, Square, Circle, ArrowRight, Eraser, Crop, RotateCw, FlipHorizontal, FlipVertical } from 'lucide-react-native';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import Button from '@/components/Button';

type AnnotationTool = 'pen' | 'text' | 'rectangle' | 'circle' | 'arrow' | 'eraser' | 'crop';

type Point = { x: number; y: number };

type Annotation = {
  id: string;
  type: AnnotationTool;
  points?: Point[];
  start?: Point;
  end?: Point;
  text?: string;
  color: string;
  strokeWidth: number;
};

type PhotoAnnotationProps = {
  visible: boolean;
  imageUri: string;
  onClose: () => void;
  onSave: (annotatedImageUri: string) => void;
};

const COLORS = [
  '#FF0000', // Red
  '#00FF00', // Green
  '#0000FF', // Blue
  '#FFFF00', // Yellow
  '#FF00FF', // Magenta
  '#00FFFF', // Cyan
  '#FFFFFF', // White
  '#000000', // Black
];

export default function PhotoAnnotation({
  visible,
  imageUri,
  onClose,
  onSave,
}: PhotoAnnotationProps) {
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [currentTool, setCurrentTool] = useState<AnnotationTool>('pen');
  const [currentColor, setCurrentColor] = useState('#FF0000');
  const [currentStrokeWidth, setCurrentStrokeWidth] = useState(3);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [textPosition, setTextPosition] = useState<Point | null>(null);
  const [cropMode, setCropMode] = useState(false);
  const [cropStart, setCropStart] = useState<Point | null>(null);
  const [cropEnd, setCropEnd] = useState<Point | null>(null);
  const [rotation, setRotation] = useState(0);
  const [flipHorizontal, setFlipHorizontal] = useState(false);
  const [flipVertical, setFlipVertical] = useState(false);

  const imageRef = useRef<View>(null);
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  const canvasWidth = screenWidth - 40;
  const canvasHeight = screenHeight - 200;

  const handleUndo = useCallback(() => {
    setAnnotations(prev => prev.slice(0, -1));
  }, []);

  const handleClear = useCallback(() => {
    setAnnotations([]);
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        setIsDrawing(true);

        if (cropMode) {
          setCropStart({ x: locationX, y: locationY });
          setCropEnd({ x: locationX, y: locationY });
          return;
        }

        if (currentTool === 'text') {
          setTextPosition({ x: locationX, y: locationY });
          setShowTextInput(true);
          return;
        }

        if (currentTool === 'pen') {
          setCurrentPoints([{ x: locationX, y: locationY }]);
        } else {
          setStartPoint({ x: locationX, y: locationY });
        }
      },
      onPanResponderMove: (evt) => {
        if (!isDrawing) return;

        const { locationX, locationY } = evt.nativeEvent;

        if (cropMode && cropStart) {
          setCropEnd({ x: locationX, y: locationY });
          return;
        }

        if (currentTool === 'pen') {
          setCurrentPoints(prev => [...prev, { x: locationX, y: locationY }]);
        }
      },
      onPanResponderRelease: (evt) => {
        if (!isDrawing) return;

        const { locationX, locationY } = evt.nativeEvent;
        setIsDrawing(false);

        if (cropMode) {
          return;
        }

        if (currentTool === 'pen' && currentPoints.length > 1) {
          const newAnnotation: Annotation = {
            id: Date.now().toString(),
            type: 'pen',
            points: currentPoints,
            color: currentColor,
            strokeWidth: currentStrokeWidth,
          };
          setAnnotations(prev => [...prev, newAnnotation]);
          setCurrentPoints([]);
        } else if (currentTool !== 'pen' && currentTool !== 'text' && startPoint) {
          const newAnnotation: Annotation = {
            id: Date.now().toString(),
            type: currentTool,
            start: startPoint,
            end: { x: locationX, y: locationY },
            color: currentColor,
            strokeWidth: currentStrokeWidth,
          };
          setAnnotations(prev => [...prev, newAnnotation]);
          setStartPoint(null);
        }
      },
    })
  ).current;

  const handleAddText = useCallback(() => {
    if (!textInput.trim() || !textPosition) return;

    const newAnnotation: Annotation = {
      id: Date.now().toString(),
      type: 'text',
      start: textPosition,
      text: textInput,
      color: currentColor,
      strokeWidth: currentStrokeWidth,
    };

    setAnnotations(prev => [...prev, newAnnotation]);
    setTextInput('');
    setTextPosition(null);
    setShowTextInput(false);
  }, [textInput, textPosition, currentColor, currentStrokeWidth]);

  const renderAnnotations = () => {
    return annotations.map(annotation => {
      switch (annotation.type) {
        case 'pen':
          if (!annotation.points || annotation.points.length < 2) return null;
          return (
            <View key={annotation.id} style={StyleSheet.absoluteFill}>
              {annotation.points.map((point, index) => {
                if (index === 0) return null;
                const prevPoint = annotation.points![index - 1];
                return renderLine(
                  prevPoint,
                  point,
                  annotation.color,
                  annotation.strokeWidth,
                  `${annotation.id}-${index}`
                );
              })}
            </View>
          );

        case 'rectangle':
          if (!annotation.start || !annotation.end) return null;
          return renderRectangle(
            annotation.start,
            annotation.end,
            annotation.color,
            annotation.strokeWidth,
            annotation.id
          );

        case 'circle':
          if (!annotation.start || !annotation.end) return null;
          return renderCircle(
            annotation.start,
            annotation.end,
            annotation.color,
            annotation.strokeWidth,
            annotation.id
          );

        case 'arrow':
          if (!annotation.start || !annotation.end) return null;
          return renderArrow(
            annotation.start,
            annotation.end,
            annotation.color,
            annotation.strokeWidth,
            annotation.id
          );

        case 'text':
          if (!annotation.start || !annotation.text) return null;
          return (
            <View
              key={annotation.id}
              style={[
                styles.textAnnotation,
                {
                  left: annotation.start.x,
                  top: annotation.start.y,
                },
              ]}
            >
              <Text
                style={[
                  styles.textAnnotationText,
                  {
                    color: annotation.color,
                    fontSize: annotation.strokeWidth * 4 + 12,
                  },
                ]}
              >
                {annotation.text}
              </Text>
            </View>
          );

        default:
          return null;
      }
    });
  };

  const renderLine = (start: Point, end: Point, color: string, width: number, key: string) => {
    const length = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2));
    const angle = Math.atan2(end.y - start.y, end.x - start.x) * (180 / Math.PI);

    return (
      <View
        key={key}
        style={[
          styles.line,
          {
            left: start.x,
            top: start.y,
            width: length,
            height: width,
            backgroundColor: color,
            transform: [{ rotate: `${angle}deg` }],
          },
        ]}
      />
    );
  };

  const renderRectangle = (start: Point, end: Point, color: string, width: number, key: string) => {
    const left = Math.min(start.x, end.x);
    const top = Math.min(start.y, end.y);
    const rectWidth = Math.abs(end.x - start.x);
    const rectHeight = Math.abs(end.y - start.y);

    return (
      <View
        key={key}
        style={[
          styles.rectangle,
          {
            left,
            top,
            width: rectWidth,
            height: rectHeight,
            borderColor: color,
            borderWidth: width,
          },
        ]}
      />
    );
  };

  const renderCircle = (start: Point, end: Point, color: string, width: number, key: string) => {
    const centerX = (start.x + end.x) / 2;
    const centerY = (start.y + end.y) / 2;
    const radius = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2)) / 2;

    return (
      <View
        key={key}
        style={[
          styles.circle,
          {
            left: centerX - radius,
            top: centerY - radius,
            width: radius * 2,
            height: radius * 2,
            borderColor: color,
            borderWidth: width,
            borderRadius: radius,
          },
        ]}
      />
    );
  };

  const renderArrow = (start: Point, end: Point, color: string, width: number, key: string) => {
    const angle = Math.atan2(end.y - start.y, end.x - start.x);
    const headLength = 15;

    const arrowTip1 = {
      x: end.x - headLength * Math.cos(angle - Math.PI / 6),
      y: end.y - headLength * Math.sin(angle - Math.PI / 6),
    };

    const arrowTip2 = {
      x: end.x - headLength * Math.cos(angle + Math.PI / 6),
      y: end.y - headLength * Math.sin(angle + Math.PI / 6),
    };

    return (
      <View key={key}>
        {renderLine(start, end, color, width, `${key}-line`)}
        {renderLine(end, arrowTip1, color, width, `${key}-tip1`)}
        {renderLine(end, arrowTip2, color, width, `${key}-tip2`)}
      </View>
    );
  };

  const handleSave = async () => {
    console.log('Saving annotated image with', annotations.length, 'annotations');
    onSave(imageUri);
  };

  const tools: { id: AnnotationTool; icon: any; label: string }[] = [
    { id: 'pen', icon: Pen, label: 'Draw' },
    { id: 'text', icon: Type, label: 'Text' },
    { id: 'rectangle', icon: Square, label: 'Rectangle' },
    { id: 'circle', icon: Circle, label: 'Circle' },
    { id: 'arrow', icon: ArrowRight, label: 'Arrow' },
    { id: 'crop', icon: Crop, label: 'Crop' },
    { id: 'eraser', icon: Eraser, label: 'Clear' },
  ];

  const transformTools = [
    { id: 'rotate' as const, icon: RotateCw, label: 'Rotate' },
    { id: 'flipH' as const, icon: FlipHorizontal, label: 'Flip H' },
    { id: 'flipV' as const, icon: FlipVertical, label: 'Flip V' },
  ];

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Annotate Photo</Text>
          <View style={styles.headerActions}>
            <Pressable onPress={handleUndo} style={styles.headerButton}>
              <Undo size={20} color={Colors.textPrimary} />
            </Pressable>
            <Pressable onPress={handleSave} style={styles.headerButton}>
              <Save size={20} color={Colors.primary} />
            </Pressable>
            <Pressable onPress={onClose} style={styles.headerButton}>
              <X size={20} color={Colors.textPrimary} />
            </Pressable>
          </View>
        </View>

        <View style={styles.canvasContainer}>
          <View
            ref={imageRef}
            style={[styles.canvas, { width: canvasWidth, height: canvasHeight }]}
            {...panResponder.panHandlers}
          >
            <Image
              source={{ uri: imageUri }}
              style={[
                styles.image,
                {
                  transform: [
                    { rotate: `${rotation}deg` },
                    { scaleX: flipHorizontal ? -1 : 1 },
                    { scaleY: flipVertical ? -1 : 1 },
                  ],
                },
              ]}
              resizeMode="contain"
            />
            {renderAnnotations()}
            {cropMode && cropStart && cropEnd && (
              <View
                style={[
                  styles.cropOverlay,
                  {
                    left: Math.min(cropStart.x, cropEnd.x),
                    top: Math.min(cropStart.y, cropEnd.y),
                    width: Math.abs(cropEnd.x - cropStart.x),
                    height: Math.abs(cropEnd.y - cropStart.y),
                  },
                ]}
              />
            )}
            {isDrawing && currentTool === 'pen' && currentPoints.length > 1 && (
              <View style={StyleSheet.absoluteFill}>
                {currentPoints.map((point, index) => {
                  if (index === 0) return null;
                  const prevPoint = currentPoints[index - 1];
                  return renderLine(
                    prevPoint,
                    point,
                    currentColor,
                    currentStrokeWidth,
                    `current-${index}`
                  );
                })}
              </View>
            )}
          </View>
        </View>

        <View style={styles.toolbar}>
          <View style={styles.toolsRow}>
            {tools.map(tool => (
              <Pressable
                key={tool.id}
                style={[
                  styles.toolButton,
                  currentTool === tool.id && styles.toolButtonActive,
                ]}
                onPress={() => {
                  if (tool.id === 'eraser') {
                    handleClear();
                  } else if (tool.id === 'crop') {
                    setCropMode(true);
                    setCurrentTool(tool.id);
                  } else {
                    setCropMode(false);
                    setCurrentTool(tool.id);
                  }
                }}
              >
                <tool.icon
                  size={20}
                  color={currentTool === tool.id ? Colors.primary : Colors.textSecondary}
                />
                <Text
                  style={[
                    styles.toolLabel,
                    currentTool === tool.id && styles.toolLabelActive,
                  ]}
                >
                  {tool.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.transformRow}>
            <Text style={styles.controlLabel}>Transform:</Text>
            {transformTools.map(tool => (
              <Pressable
                key={tool.id}
                style={styles.transformButton}
                onPress={() => {
                  if (tool.id === 'rotate') {
                    setRotation(prev => (prev + 90) % 360);
                  } else if (tool.id === 'flipH') {
                    setFlipHorizontal(prev => !prev);
                  } else if (tool.id === 'flipV') {
                    setFlipVertical(prev => !prev);
                  }
                }}
              >
                <tool.icon size={18} color={Colors.textPrimary} />
                <Text style={styles.transformLabel}>{tool.label}</Text>
              </Pressable>
            ))}
          </View>

          {!cropMode && (
            <View style={styles.controlsRow}>
              <View style={styles.colorPicker}>
                <Text style={styles.controlLabel}>Color:</Text>
                <Pressable
                  style={[styles.colorButton, { backgroundColor: currentColor }]}
                  onPress={() => setShowColorPicker(!showColorPicker)}
                />
              </View>

              <View style={styles.strokePicker}>
                <Text style={styles.controlLabel}>Width: {currentStrokeWidth}px</Text>
                <View style={styles.strokeButtons}>
                  {[1, 3, 5, 8].map(size => (
                    <Pressable
                      key={size}
                      style={[
                        styles.strokeButton,
                        currentStrokeWidth === size && styles.strokeButtonActive,
                      ]}
                      onPress={() => setCurrentStrokeWidth(size)}
                    >
                      <View
                        style={[
                          styles.strokePreview,
                          { width: size * 3, height: size * 3, backgroundColor: Colors.textPrimary },
                        ]}
                      />
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          )}

          {cropMode && (
            <View style={styles.cropInstructions}>
              <Text style={styles.cropInstructionText}>
                Drag to select the area you want to keep
              </Text>
              <View style={styles.cropActions}>
                <Button
                  title="Cancel"
                  onPress={() => {
                    setCropMode(false);
                    setCropStart(null);
                    setCropEnd(null);
                    setCurrentTool('pen');
                  }}
                  variant="outline"
                />
                <Button
                  title="Apply Crop"
                  onPress={() => {
                    console.log('Crop applied');
                    setCropMode(false);
                    setCropStart(null);
                    setCropEnd(null);
                    setCurrentTool('pen');
                  }}
                />
              </View>
            </View>
          )}

          {showColorPicker && (
            <View style={styles.colorPalette}>
              {COLORS.map(color => (
                <Pressable
                  key={color}
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: color },
                    currentColor === color && styles.colorSwatchActive,
                  ]}
                  onPress={() => {
                    setCurrentColor(color);
                    setShowColorPicker(false);
                  }}
                />
              ))}
            </View>
          )}
        </View>

        <Modal visible={showTextInput} transparent animationType="fade">
          <View style={styles.textInputModal}>
            <View style={styles.textInputContainer}>
              <Text style={styles.textInputTitle}>Add Text</Text>
              <TextInput
                style={styles.textInputField}
                placeholder="Enter text..."
                placeholderTextColor={Colors.textSecondary}
                value={textInput}
                onChangeText={setTextInput}
                autoFocus
                multiline
              />
              <View style={styles.textInputActions}>
                <Button
                  title="Cancel"
                  onPress={() => {
                    setShowTextInput(false);
                    setTextInput('');
                    setTextPosition(null);
                  }}
                  variant="outline"
                />
                <Button title="Add" onPress={handleAddText} />
              </View>
            </View>
          </View>
        </Modal>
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
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  title: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  headerButton: {
    padding: Spacing.sm,
  },
  canvasContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    padding: Spacing.lg,
  },
  canvas: {
    position: 'relative',
    backgroundColor: '#1a1a1a',
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  line: {
    position: 'absolute',
    transformOrigin: 'left center',
  },
  rectangle: {
    position: 'absolute',
    backgroundColor: 'transparent',
  },
  circle: {
    position: 'absolute',
    backgroundColor: 'transparent',
  },
  textAnnotation: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 4,
    borderRadius: 4,
  },
  textAnnotationText: {
    fontWeight: '600' as const,
  },
  toolbar: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
    padding: Spacing.lg,
  },
  toolsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
    flexWrap: 'wrap',
  },
  toolButton: {
    flex: 1,
    minWidth: 80,
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: Colors.outline,
    backgroundColor: Colors.background,
  },
  toolButtonActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}15`,
  },
  toolLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 4,
    fontWeight: '500' as const,
  },
  toolLabelActive: {
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.lg,
  },
  colorPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  controlLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  colorButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Colors.outline,
  },
  strokePicker: {
    flex: 1,
  },
  strokeButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  strokeButton: {
    flex: 1,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: Colors.outline,
    backgroundColor: Colors.background,
  },
  strokeButtonActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}15`,
  },
  strokePreview: {
    borderRadius: 10,
  },
  transformRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.outline,
  },
  transformButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  transformLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  cropOverlay: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    backgroundColor: 'rgba(0, 123, 255, 0.1)',
  },
  cropInstructions: {
    padding: Spacing.md,
    backgroundColor: Colors.background,
    borderRadius: radius.sm,
    marginTop: Spacing.md,
  },
  cropInstructionText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  cropActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  colorPalette: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.background,
    borderRadius: radius.sm,
  },
  colorSwatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Colors.outline,
  },
  colorSwatchActive: {
    borderColor: Colors.textPrimary,
    borderWidth: 3,
  },
  textInputModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textInputContainer: {
    backgroundColor: Colors.surface,
    borderRadius: radius.md,
    padding: Spacing.xl,
    width: '80%',
    maxWidth: 400,
  },
  textInputTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  textInputField: {
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    padding: Spacing.md,
    fontSize: 16,
    color: Colors.textPrimary,
    backgroundColor: Colors.background,
    minHeight: 100,
    marginBottom: Spacing.lg,
    textAlignVertical: 'top',
  },
  textInputActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
});

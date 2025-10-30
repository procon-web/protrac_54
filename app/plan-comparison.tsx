import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  Platform,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ArrowLeftRight, ZoomIn, ZoomOut, Link2, X } from 'lucide-react-native';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import { Plan } from '@/types';
import Button from '@/components/Button';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function PlanComparisonScreen() {
  const router = useRouter();
  
  const [leftPlan, setLeftPlan] = useState<Plan | null>(null);
  const [rightPlan, setRightPlan] = useState<Plan | null>(null);
  const [viewMode, setViewMode] = useState<'side-by-side' | 'overlay' | 'slider'>('side-by-side');
  const [opacity, setOpacity] = useState(0.5);
  const [sliderPosition, setSliderPosition] = useState(0.5);
  const [scale, setScale] = useState(1);

  const handleZoomIn = () => {
    setScale(Math.min(scale * 1.5, 5));
  };

  const handleZoomOut = () => {
    setScale(Math.max(scale / 1.5, 1));
  };

  const handleSwapPlans = () => {
    const temp = leftPlan;
    setLeftPlan(rightPlan);
    setRightPlan(temp);
  };

  const renderSideBySide = () => (
    <View style={styles.sideBySideContainer}>
      <View style={styles.planColumn}>
        <Text style={styles.planLabel}>
          {leftPlan ? leftPlan.name : 'Select Plan'}
        </Text>
        {leftPlan && (
          Platform.OS === 'web' && leftPlan.fileType === 'pdf' ? (
            <iframe
              src={leftPlan.fileUrl}
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
              }}
            />
          ) : (
            <Image
              source={{ uri: leftPlan.fileUrl }}
              style={styles.planImage}
              resizeMode="contain"
            />
          )
        )}
      </View>
      
      <View style={styles.divider} />
      
      <View style={styles.planColumn}>
        <Text style={styles.planLabel}>
          {rightPlan ? rightPlan.name : 'Select Plan'}
        </Text>
        {rightPlan && (
          Platform.OS === 'web' && rightPlan.fileType === 'pdf' ? (
            <iframe
              src={rightPlan.fileUrl}
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
              }}
            />
          ) : (
            <Image
              source={{ uri: rightPlan.fileUrl }}
              style={styles.planImage}
              resizeMode="contain"
            />
          )
        )}
      </View>
    </View>
  );

  const renderOverlay = () => (
    <View style={styles.overlayContainer}>
      {leftPlan && (
        Platform.OS === 'web' && leftPlan.fileType === 'pdf' ? (
          <iframe
            src={leftPlan.fileUrl}
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              position: 'absolute',
            }}
          />
        ) : (
          <Image
            source={{ uri: leftPlan.fileUrl }}
            style={[styles.overlayImage, { opacity: 1 }]}
            resizeMode="contain"
          />
        )
      )}
      {rightPlan && (
        Platform.OS === 'web' && rightPlan.fileType === 'pdf' ? null : (
          <Image
            source={{ uri: rightPlan.fileUrl }}
            style={[styles.overlayImage, { opacity }]}
            resizeMode="contain"
          />
        )
      )}
      
      <View style={styles.opacityControl}>
        <Text style={styles.opacityLabel}>Overlay Opacity</Text>
        <View style={styles.opacitySlider}>
          {[0, 0.25, 0.5, 0.75, 1].map((value) => (
            <TouchableOpacity
              key={value}
              style={[
                styles.opacityButton,
                opacity === value && styles.opacityButtonActive,
              ]}
              onPress={() => setOpacity(value)}
            >
              <Text
                style={[
                  styles.opacityButtonText,
                  opacity === value && styles.opacityButtonTextActive,
                ]}
              >
                {Math.round(value * 100)}%
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Compare Plans',
          headerStyle: { backgroundColor: Colors.background },
          headerRight: () => (
            <View style={styles.headerActions}>
              <TouchableOpacity onPress={handleSwapPlans} style={styles.headerButton}>
                <ArrowLeftRight size={22} color={Colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleZoomOut} style={styles.headerButton}>
                <ZoomOut size={22} color={Colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleZoomIn} style={styles.headerButton}>
                <ZoomIn size={22} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      <View style={styles.modeSelector}>
        <TouchableOpacity
          style={[
            styles.modeButton,
            viewMode === 'side-by-side' && styles.modeButtonActive,
          ]}
          onPress={() => setViewMode('side-by-side')}
        >
          <Text
            style={[
              styles.modeButtonText,
              viewMode === 'side-by-side' && styles.modeButtonTextActive,
            ]}
          >
            Side by Side
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.modeButton,
            viewMode === 'overlay' && styles.modeButtonActive,
          ]}
          onPress={() => setViewMode('overlay')}
        >
          <Text
            style={[
              styles.modeButtonText,
              viewMode === 'overlay' && styles.modeButtonTextActive,
            ]}
          >
            Overlay
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.viewerContainer}>
        {viewMode === 'side-by-side' && renderSideBySide()}
        {viewMode === 'overlay' && renderOverlay()}
      </View>

      {!leftPlan || !rightPlan ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            Select plans to compare
          </Text>
          <Button
            title="Select Plans"
            onPress={() => {}}
            style={styles.selectButton}
          />
        </View>
      ) : null}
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
  modeSelector: {
    flexDirection: 'row',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  modeButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.muted,
    alignItems: 'center',
  },
  modeButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  modeButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  modeButtonTextActive: {
    color: '#FFFFFF',
  },
  viewerContainer: {
    flex: 1,
  },
  sideBySideContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  planColumn: {
    flex: 1,
    backgroundColor: '#000000',
  },
  planLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#FFFFFF',
    padding: Spacing.sm,
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  planImage: {
    flex: 1,
    width: '100%',
  },
  divider: {
    width: 2,
    backgroundColor: Colors.primary,
  },
  overlayContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  overlayImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  opacityControl: {
    position: 'absolute',
    bottom: Spacing.lg,
    left: Spacing.lg,
    right: Spacing.lg,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 12,
    padding: Spacing.md,
  },
  opacityLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#FFFFFF',
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  opacitySlider: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  opacityButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
  },
  opacityButtonActive: {
    backgroundColor: Colors.primary,
  },
  opacityButtonText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  opacityButtonTextActive: {
    color: '#FFFFFF',
  },
  emptyState: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  emptyText: {
    fontSize: 18,
    color: '#FFFFFF',
    marginBottom: Spacing.md,
  },
  selectButton: {
    minWidth: 200,
  },
});

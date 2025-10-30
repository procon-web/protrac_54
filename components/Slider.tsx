import { Platform, StyleSheet, View, PanResponder, Animated } from 'react-native';
import { useRef, useEffect } from 'react';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';

type SliderProps = {
  value: number;
  onValueChange?: (value: number) => void;
  onChangeEnd?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  error?: boolean;
  errorText?: string;
  showLabels?: boolean;
  showValueLabel?: boolean;
  getProgressColor?: (value: number) => string;
  testID?: string;
};

export default function Slider({
  value,
  onValueChange,
  onChangeEnd,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  error = false,
  getProgressColor,
  testID,
}: SliderProps) {
  const trackWidthRef = useRef(0);
  const lastHapticValue = useRef(value);
  const animatedValue = useRef(new Animated.Value(value)).current;
  const currentValueRef = useRef(value);

  useEffect(() => {
    currentValueRef.current = value;
    animatedValue.setValue(value);
  }, [value, animatedValue]);

  const triggerHaptic = (newValue: number) => {
    if (Platform.OS === 'web') return;
    
    const steppedValue = Math.round(newValue / step) * step;
    if (Math.abs(steppedValue - lastHapticValue.current) >= step) {
      Haptics.selectionAsync().catch(() => {});
      lastHapticValue.current = steppedValue;
    }
  };

  const updateValue = (locationX: number) => {
    if (trackWidthRef.current === 0 || disabled) return;

    const clampedX = Math.min(trackWidthRef.current, Math.max(0, locationX));
    const rawPercentage = (clampedX / trackWidthRef.current) * 100;
    const rawValue = min + (rawPercentage / 100) * (max - min);
    const steppedValue = Math.round(rawValue / step) * step;
    const clampedValue = Math.min(max, Math.max(min, steppedValue));

    if (clampedValue !== currentValueRef.current) {
      currentValueRef.current = clampedValue;
      animatedValue.setValue(clampedValue);
      onValueChange?.(clampedValue);
      triggerHaptic(clampedValue);
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled,
      onStartShouldSetPanResponderCapture: () => !disabled,
      onMoveShouldSetPanResponder: () => !disabled,
      onMoveShouldSetPanResponderCapture: () => !disabled,
      onPanResponderTerminationRequest: () => false,
      
      onPanResponderGrant: (evt) => {
        if (disabled) return;
        updateValue(evt.nativeEvent.locationX);
      },
      
      onPanResponderMove: (evt) => {
        if (disabled) return;
        updateValue(evt.nativeEvent.locationX);
      },
      
      onPanResponderRelease: () => {
        if (disabled) return;
        onChangeEnd?.(currentValueRef.current);
      },
      
      onPanResponderTerminate: () => {
        if (disabled) return;
        onChangeEnd?.(currentValueRef.current);
      },
    })
  ).current;

  const normalizedValue = Math.min(max, Math.max(min, value));
  const percentage = ((normalizedValue - min) / (max - min)) * 100;

  const thumbColor = error 
    ? Colors.danger 
    : getProgressColor 
      ? getProgressColor(normalizedValue) 
      : '#3B82F6';

  const trackColor = error 
    ? Colors.danger 
    : getProgressColor 
      ? getProgressColor(normalizedValue) 
      : '#3B82F6';

  return (
    <View style={styles.container}>
      <View 
        style={styles.trackContainer}
        onLayout={(e) => {
          trackWidthRef.current = e.nativeEvent.layout.width;
        }}
        {...panResponder.panHandlers}
      >
        <View style={styles.trackBg}>
          <View
            style={[
              styles.trackFill,
              {
                width: `${percentage}%`,
                backgroundColor: trackColor,
              },
            ]}
          />
        </View>
        <View
          style={[
            styles.thumb,
            {
              left: `${percentage}%`,
              backgroundColor: thumbColor,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 40,
    justifyContent: 'center',
  },
  trackContainer: {
    height: 40,
    justifyContent: 'center',
    position: 'relative' as const,
  },
  trackBg: {
    height: 6,
    backgroundColor: '#D1D5DB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  trackFill: {
    height: '100%',
    borderRadius: 3,
  },
  thumb: {
    position: 'absolute' as const,
    top: '50%',
    width: 20,
    height: 20,
    borderRadius: 10,
    marginLeft: -10,
    marginTop: -10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
});

import { ReactNode, useRef } from 'react';
import { Animated, PanResponder, StyleSheet, Text, TouchableOpacity, View, ViewStyle, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/contexts/ThemeContext';

type SwipeAction = {
  label: string;
  color: string;
  icon?: ReactNode;
  onPress: () => void;
};

type SwipeableListItemProps = {
  children: ReactNode;
  leftActions?: SwipeAction[];
  rightActions?: SwipeAction[];
  style?: ViewStyle;
  disabled?: boolean;
};

const SWIPE_THRESHOLD = 80;
const ACTION_WIDTH = 80;

export default function SwipeableListItem({
  children,
  leftActions = [],
  rightActions = [],
  style,
  disabled = false,
}: SwipeableListItemProps) {
  const { theme } = useTheme();
  const pan = useRef(new Animated.Value(0)).current;
  const lastOffset = useRef(0);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled && (leftActions.length > 0 || rightActions.length > 0),
      onMoveShouldSetPanResponder: (_, gesture) => {
        return !disabled && Math.abs(gesture.dx) > 10;
      },
      onPanResponderGrant: () => {
        pan.setOffset(lastOffset.current);
        pan.setValue(0);
      },
      onPanResponderMove: (_, gesture) => {
        const maxLeft = leftActions.length * ACTION_WIDTH;
        const maxRight = -rightActions.length * ACTION_WIDTH;
        
        let value = gesture.dx;
        if (value > maxLeft) value = maxLeft;
        if (value < maxRight) value = maxRight;
        
        pan.setValue(value);

        if (Platform.OS !== 'web' && Math.abs(gesture.dx) > SWIPE_THRESHOLD) {
          const shouldHaptic = Math.floor(Math.abs(gesture.dx) / SWIPE_THRESHOLD);
          if (shouldHaptic !== Math.floor(Math.abs(lastOffset.current) / SWIPE_THRESHOLD)) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
        }
      },
      onPanResponderRelease: (_, gesture) => {
        pan.flattenOffset();
        lastOffset.current = gesture.dx;

        if (Math.abs(gesture.dx) < 40) {
          Animated.spring(pan, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
          lastOffset.current = 0;
        } else {
          const snapValue = gesture.dx > 0
            ? Math.min(leftActions.length * ACTION_WIDTH, Math.ceil(gesture.dx / ACTION_WIDTH) * ACTION_WIDTH)
            : Math.max(-rightActions.length * ACTION_WIDTH, Math.floor(gesture.dx / ACTION_WIDTH) * ACTION_WIDTH);
          
          Animated.spring(pan, {
            toValue: snapValue,
            useNativeDriver: true,
          }).start();
          lastOffset.current = snapValue;
        }
      },
    })
  ).current;

  const handleActionPress = async (action: SwipeAction) => {
    if (Platform.OS !== 'web') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    Animated.spring(pan, {
      toValue: 0,
      useNativeDriver: true,
    }).start();
    lastOffset.current = 0;
    
    action.onPress();
  };

  if (disabled || (leftActions.length === 0 && rightActions.length === 0)) {
    return <View style={style}>{children}</View>;
  }

  return (
    <View style={[styles.container, style]}>
      {leftActions.length > 0 && (
        <View style={[styles.actionsContainer, styles.leftActions]}>
          {leftActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.action, { backgroundColor: action.color, width: ACTION_WIDTH }]}
              onPress={() => handleActionPress(action)}
            >
              {action.icon}
              <Text style={styles.actionText}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {rightActions.length > 0 && (
        <View style={[styles.actionsContainer, styles.rightActions]}>
          {rightActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.action, { backgroundColor: action.color, width: ACTION_WIDTH }]}
              onPress={() => handleActionPress(action)}
            >
              {action.icon}
              <Text style={styles.actionText}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Animated.View
        style={[
          styles.content,
          {
            transform: [{ translateX: pan }],
            backgroundColor: theme.surface,
          },
        ]}
        {...panResponder.panHandlers}
      >
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
  },
  content: {
    zIndex: 1,
  },
  actionsContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftActions: {
    left: 0,
  },
  rightActions: {
    right: 0,
  },
  action: {
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600' as const,
    marginTop: 4,
  },
});

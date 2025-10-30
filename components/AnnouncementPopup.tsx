import { useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Platform, Animated } from 'react-native';
import { Bell, X } from 'lucide-react-native';
import { useAnnouncements } from '@/contexts/AnnouncementContext';
import ColorsImport from '@/constants/colors';
import Spacing from '@/constants/spacing';

const Colors = {
  ...ColorsImport,
  text: ColorsImport.textPrimary,
  border: ColorsImport.outline,
};

export default function AnnouncementPopup() {
  const { activePopupAnnouncement, dismissPopup } = useAnnouncements();
  const slideAnim = new Animated.Value(-100);

  useEffect(() => {
    if (activePopupAnnouncement) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 8,
      }).start();

      const timer = setTimeout(() => {
        handleDismiss();
      }, 8000);

      return () => clearTimeout(timer);
    }
  }, [activePopupAnnouncement]);

  const handleDismiss = () => {
    Animated.timing(slideAnim, {
      toValue: -100,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      dismissPopup();
    });
  };

  if (!activePopupAnnouncement) return null;

  const priorityColors = {
    urgent: '#DC2626',
    important: '#F59E0B',
    normal: Colors.primary,
  };

  return (
    <Modal
      visible={!!activePopupAnnouncement}
      transparent
      animationType="none"
      onRequestClose={handleDismiss}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.popup,
            {
              transform: [{ translateY: slideAnim }],
              borderLeftColor: priorityColors[activePopupAnnouncement.priority],
            },
          ]}
        >
          <View style={styles.header}>
            <Bell size={20} color={priorityColors[activePopupAnnouncement.priority]} />
            <Text style={styles.title}>New Announcement</Text>
            <TouchableOpacity onPress={handleDismiss} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <X size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.subject} numberOfLines={1}>
            {activePopupAnnouncement.subject}
          </Text>

          <Text style={styles.message} numberOfLines={2}>
            {activePopupAnnouncement.message}
          </Text>

          <Text style={styles.from}>
            From: {activePopupAnnouncement.createdByName}
          </Text>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingTop: Platform.select({ ios: 50, android: 10 }),
    paddingHorizontal: Spacing.md,
  },
  popup: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: Spacing.md,
    borderLeftWidth: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
  },
  subject: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  message: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.xs,
  },
  from: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontStyle: 'italic' as const,
  },
});

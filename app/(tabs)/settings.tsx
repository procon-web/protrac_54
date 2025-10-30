import { Alert, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { LogOut, User, Lock, Users, Image as ImageIcon, X, Clock, QrCode, UsersRound, Languages } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import Card from '@/components/Card';
import Header from '@/components/Header';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import { useAuth } from '@/contexts/AuthContext';
import { useAnnouncements } from '@/contexts/AnnouncementContext';
import { useGroups } from '@/contexts/GroupContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { AVAILABLE_LANGUAGES } from '@/constants/languages';
import GroupManagementModal from '@/components/GroupManagementModal';

type WatermarkPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const { settings: announcementSettings, updateSettings } = useAnnouncements();
  const { groups } = useGroups();
  const { currentLanguage, enabledLanguages, setLanguage, t } = useLanguage();
  const router = useRouter();
  const [showAnnouncementSettingsModal, setShowAnnouncementSettingsModal] = useState(false);
  const [showGroupManagementModal, setShowGroupManagementModal] = useState(false);
  const [showWatermarkModal, setShowWatermarkModal] = useState(false);
  const [showSleepTimeoutModal, setShowSleepTimeoutModal] = useState(false);
  const [sleepTimeout, setSleepTimeout] = useState(30);
  const [watermarkSettings, setWatermarkSettings] = useState<{
    clientLogo: { enabled: boolean; position: WatermarkPosition };
    appLogo: { enabled: boolean; position: WatermarkPosition };
    timestamp: { enabled: boolean; position: WatermarkPosition };
    location: { enabled: boolean; position: WatermarkPosition };
    username: { enabled: boolean; position: WatermarkPosition };
  }>({
    clientLogo: { enabled: true, position: 'top-left' as WatermarkPosition },
    appLogo: { enabled: true, position: 'top-right' as WatermarkPosition },
    timestamp: { enabled: true, position: 'bottom-left' as WatermarkPosition },
    location: { enabled: true, position: 'bottom-left' as WatermarkPosition },
    username: { enabled: true, position: 'bottom-right' as WatermarkPosition },
  });

  useEffect(() => {
    loadSleepTimeout();
    loadWatermarkSettings();
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') {
      return;
    }
    
    if (sleepTimeout === 0) {
      activateKeepAwakeAsync();
    } else {
      deactivateKeepAwake();
    }
  }, [sleepTimeout]);

  const loadSleepTimeout = async () => {
    try {
      const stored = await AsyncStorage.getItem('screen_sleep_timeout');
      if (stored) {
        setSleepTimeout(parseInt(stored));
      }
    } catch (error) {
      console.error('Error loading sleep timeout:', error);
    }
  };

  const loadWatermarkSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem('watermark_settings');
      if (stored) {
        setWatermarkSettings(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading watermark settings:', error);
    }
  };

  const saveSleepTimeout = async (timeout: number) => {
    try {
      await AsyncStorage.setItem('screen_sleep_timeout', String(timeout));
      setSleepTimeout(timeout);
      console.log('Sleep timeout saved:', timeout);
    } catch (error) {
      console.error('Error saving sleep timeout:', error);
    }
  };

  const saveWatermarkSettings = async () => {
    try {
      await AsyncStorage.setItem('watermark_settings', JSON.stringify(watermarkSettings));
      console.log('Watermark settings saved');
      Alert.alert('Success', 'Watermark settings saved');
      setShowWatermarkModal(false);
    } catch (error) {
      console.error('Error saving watermark settings:', error);
      Alert.alert('Error', 'Failed to save watermark settings');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Header title={t.settings.title} />
      
      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <Card style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <User size={32} color={Colors.primary} />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
              <Text style={styles.profileRole}>{user?.role}</Text>
            </View>
          </View>
        </Card>

        <Text style={styles.sectionTitle}>{t.settings.account}</Text>
        
        <Card style={styles.menuItem}>
          <View style={styles.menuItemContent}>
            <Lock size={20} color={Colors.textPrimary} />
            <Text style={styles.menuItemText}>{t.settings.changePassword}</Text>
          </View>
        </Card>

        <Text style={styles.sectionTitle}>{t.settings.management}</Text>
        
        {(user?.role === 'admin' || user?.role === 'superuser') && (
          <Card onPress={() => router.push('/user-management')} style={styles.menuItem}>
            <View style={styles.menuItemContent}>
              <Users size={20} color={Colors.primary} />
              <Text style={styles.menuItemText}>{t.settings.userCompanyManagement}</Text>
            </View>
          </Card>
        )}

        {(user?.role === 'superuser' || user?.role === 'admin' || user?.role === 'engineer') && (
          <Card onPress={() => router.push('/qr-codes')} style={styles.menuItem}>
            <View style={styles.menuItemContent}>
              <QrCode size={20} color={Colors.secondary} />
              <Text style={styles.menuItemText}>{t.settings.qrCodeGenerator}</Text>
            </View>
          </Card>
        )}

        <Card onPress={() => setShowWatermarkModal(true)} style={styles.menuItem}>
          <View style={styles.menuItemContent}>
            <ImageIcon size={20} color={Colors.info} />
            <Text style={styles.menuItemText}>{t.settings.photoWatermarkSettings}</Text>
          </View>
        </Card>

        <Card onPress={() => setShowSleepTimeoutModal(true)} style={styles.menuItem}>
          <View style={styles.menuItemContent}>
            <Clock size={20} color={Colors.secondary} />
            <View style={styles.menuItemTextContainer}>
              <Text style={styles.menuItemText}>{t.settings.screenSleepTimeout}</Text>
              <Text style={styles.menuItemSubtext}>
                {sleepTimeout === 0 ? t.settings.never : `${sleepTimeout} ${t.settings.seconds}`}
              </Text>
            </View>
          </View>
        </Card>

        {(user?.role === 'admin' || user?.role === 'superuser') && announcementSettings.enabled && (
          <Card onPress={() => setShowAnnouncementSettingsModal(true)} style={styles.menuItem}>
            <View style={styles.menuItemContent}>
              <ImageIcon size={20} color={Colors.warning} />
              <Text style={styles.menuItemText}>{t.settings.announcementPermissions}</Text>
            </View>
          </Card>
        )}

        {(user?.role === 'admin' || user?.role === 'superuser') && (
          <Card onPress={() => setShowGroupManagementModal(true)} style={styles.menuItem}>
            <View style={styles.menuItemContent}>
              <UsersRound size={20} color={Colors.success} />
              <View style={styles.menuItemTextContainer}>
                <Text style={styles.menuItemText}>{t.settings.customGroups}</Text>
                <Text style={styles.menuItemSubtext}>
                  {groups.length} {t.settings.groups}
                </Text>
              </View>
            </View>
          </Card>
        )}

        <Text style={styles.sectionTitle}>{t.settings.company}</Text>
        <Card style={styles.infoCard}>
          <Text style={styles.infoLabel}>{t.settings.companyName}</Text>
          <Text style={styles.infoValue}>{user?.companyName}</Text>
        </Card>

        <Text style={styles.sectionTitle}>Language</Text>
        {user?.role === 'superuser' && (
          <Card onPress={() => router.push('/superuser-tools')} style={styles.menuItem}>
            <View style={styles.menuItemContent}>
              <Languages size={20} color={Colors.info} />
              <View style={styles.menuItemTextContainer}>
                <Text style={styles.menuItemText}>Language Configuration</Text>
                <Text style={styles.menuItemSubtext}>
                  {enabledLanguages.length} language(s) enabled
                </Text>
              </View>
            </View>
          </Card>
        )}
        
        {enabledLanguages.length > 1 && (
          <Card style={styles.languageCard}>
            <View style={styles.languageHeader}>
              <Languages size={20} color={Colors.primary} />
              <Text style={styles.languageTitle}>App Language</Text>
            </View>
            <Text style={styles.languageSubtitle}>
              Select your preferred language
            </Text>
            <View style={styles.languageOptions}>
              {enabledLanguages.map((langCode) => {
                const language = AVAILABLE_LANGUAGES.find(l => l.code === langCode);
                if (!language) return null;
                const isSelected = currentLanguage === langCode;
                
                return (
                  <Pressable
                    key={langCode}
                    style={[
                      styles.languageOption,
                      isSelected && styles.languageOptionActive
                    ]}
                    onPress={() => setLanguage(langCode)}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[
                        styles.languageOptionName,
                        isSelected && styles.languageOptionTextActive
                      ]}>
                        {language.name}
                      </Text>
                      <Text style={[
                        styles.languageOptionNative,
                        isSelected && styles.languageOptionTextActive
                      ]}>
                        {language.nativeName}
                      </Text>
                    </View>
                    {isSelected && (
                      <View style={styles.languageCheckmark} />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </Card>
        )}

        <Card onPress={handleLogout} style={[styles.menuItem, styles.logoutItem]}>
          <View style={styles.menuItemContent}>
            <LogOut size={20} color={Colors.danger} />
            <Text style={[styles.menuItemText, styles.logoutText]}>Logout</Text>
          </View>
        </Card>

        <Text style={styles.version}>Version 1.0.0</Text>
      </ScrollView>

      <Modal visible={showSleepTimeoutModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Screen Sleep Timeout</Text>
              <Pressable onPress={() => setShowSleepTimeoutModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </Pressable>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalDescription}>
                Set how long the screen stays on before it goes to sleep. Select &ldquo;Never&rdquo; to keep the screen always on.
              </Text>

              <View style={styles.timeoutOptions}>
                {[15, 30, 60, 120, 300, 0].map((timeout) => (
                  <Pressable
                    key={timeout}
                    style={[
                      styles.timeoutOption,
                      sleepTimeout === timeout && styles.timeoutOptionActive,
                    ]}
                    onPress={() => saveSleepTimeout(timeout)}
                  >
                    <Text
                      style={[
                        styles.timeoutOptionText,
                        sleepTimeout === timeout && styles.timeoutOptionTextActive,
                      ]}
                    >
                      {timeout === 0 ? 'Never' : `${timeout} seconds`}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {sleepTimeout === 0 && (
                <View style={styles.warningBox}>
                  <Text style={styles.warningText}>
                    ⚠️ Keeping the screen always on will drain battery faster.
                  </Text>
                </View>
              )}
            </ScrollView>

            <View style={styles.modalFooter}>
              <Pressable
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => {
                  setShowSleepTimeoutModal(false);
                  Alert.alert('Success', 'Screen sleep timeout updated');
                }}
              >
                <Text style={styles.modalButtonText}>Done</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showWatermarkModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Photo Watermark Settings</Text>
              <Pressable onPress={() => setShowWatermarkModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </Pressable>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalDescription}>
                Configure watermarks for all photos taken within the app. Watermarks will be automatically applied to photos.
              </Text>

              <View style={styles.watermarkSection}>
                <Text style={styles.watermarkTitle}>Client Logo</Text>
                <View style={styles.watermarkRow}>
                  <Text style={styles.watermarkLabel}>Show on photos</Text>
                  <Switch
                    value={watermarkSettings.clientLogo.enabled}
                    onValueChange={(val) => setWatermarkSettings({
                      ...watermarkSettings,
                      clientLogo: { ...watermarkSettings.clientLogo, enabled: val }
                    })}
                    trackColor={{ false: Colors.outline, true: Colors.primary }}
                  />
                </View>
                {watermarkSettings.clientLogo.enabled && (
                  <View style={styles.positionSelector}>
                    <Text style={styles.positionLabel}>Position:</Text>
                    <View style={styles.positionGrid}>
                      {(['top-left', 'top-right', 'bottom-left', 'bottom-right'] as WatermarkPosition[]).map((pos) => (
                        <Pressable
                          key={pos}
                          style={[
                            styles.positionButton,
                            watermarkSettings.clientLogo.position === pos && styles.positionButtonActive
                          ]}
                          onPress={() => setWatermarkSettings({
                            ...watermarkSettings,
                            clientLogo: { ...watermarkSettings.clientLogo, position: pos }
                          })}
                        >
                          <Text style={[
                            styles.positionButtonText,
                            watermarkSettings.clientLogo.position === pos && styles.positionButtonTextActive
                          ]}>
                            {pos.replace('-', ' ')}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                )}
              </View>

              <View style={styles.watermarkSection}>
                <Text style={styles.watermarkTitle}>App Logo</Text>
                <View style={styles.watermarkRow}>
                  <Text style={styles.watermarkLabel}>Show on photos</Text>
                  <Switch
                    value={watermarkSettings.appLogo.enabled}
                    onValueChange={(val) => setWatermarkSettings({
                      ...watermarkSettings,
                      appLogo: { ...watermarkSettings.appLogo, enabled: val }
                    })}
                    trackColor={{ false: Colors.outline, true: Colors.primary }}
                  />
                </View>
                {watermarkSettings.appLogo.enabled && (
                  <View style={styles.positionSelector}>
                    <Text style={styles.positionLabel}>Position:</Text>
                    <View style={styles.positionGrid}>
                      {(['top-left', 'top-right', 'bottom-left', 'bottom-right'] as WatermarkPosition[]).map((pos) => (
                        <Pressable
                          key={pos}
                          style={[
                            styles.positionButton,
                            watermarkSettings.appLogo.position === pos && styles.positionButtonActive
                          ]}
                          onPress={() => setWatermarkSettings({
                            ...watermarkSettings,
                            appLogo: { ...watermarkSettings.appLogo, position: pos }
                          })}
                        >
                          <Text style={[
                            styles.positionButtonText,
                            watermarkSettings.appLogo.position === pos && styles.positionButtonTextActive
                          ]}>
                            {pos.replace('-', ' ')}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                )}
              </View>

              <View style={styles.watermarkSection}>
                <Text style={styles.watermarkTitle}>Date & Time</Text>
                <View style={styles.watermarkRow}>
                  <Text style={styles.watermarkLabel}>Show on photos</Text>
                  <Switch
                    value={watermarkSettings.timestamp.enabled}
                    onValueChange={(val) => setWatermarkSettings({
                      ...watermarkSettings,
                      timestamp: { ...watermarkSettings.timestamp, enabled: val }
                    })}
                    trackColor={{ false: Colors.outline, true: Colors.primary }}
                  />
                </View>
                {watermarkSettings.timestamp.enabled && (
                  <View style={styles.positionSelector}>
                    <Text style={styles.positionLabel}>Position:</Text>
                    <View style={styles.positionGrid}>
                      {(['top-left', 'top-right', 'bottom-left', 'bottom-right'] as WatermarkPosition[]).map((pos) => (
                        <Pressable
                          key={pos}
                          style={[
                            styles.positionButton,
                            watermarkSettings.timestamp.position === pos && styles.positionButtonActive
                          ]}
                          onPress={() => setWatermarkSettings({
                            ...watermarkSettings,
                            timestamp: { ...watermarkSettings.timestamp, position: pos }
                          })}
                        >
                          <Text style={[
                            styles.positionButtonText,
                            watermarkSettings.timestamp.position === pos && styles.positionButtonTextActive
                          ]}>
                            {pos.replace('-', ' ')}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                )}
              </View>

              <View style={styles.watermarkSection}>
                <Text style={styles.watermarkTitle}>Location (GPS)</Text>
                <View style={styles.watermarkRow}>
                  <Text style={styles.watermarkLabel}>Show on photos</Text>
                  <Switch
                    value={watermarkSettings.location.enabled}
                    onValueChange={(val) => setWatermarkSettings({
                      ...watermarkSettings,
                      location: { ...watermarkSettings.location, enabled: val }
                    })}
                    trackColor={{ false: Colors.outline, true: Colors.primary }}
                  />
                </View>
                {watermarkSettings.location.enabled && (
                  <View style={styles.positionSelector}>
                    <Text style={styles.positionLabel}>Position:</Text>
                    <View style={styles.positionGrid}>
                      {(['top-left', 'top-right', 'bottom-left', 'bottom-right'] as WatermarkPosition[]).map((pos) => (
                        <Pressable
                          key={pos}
                          style={[
                            styles.positionButton,
                            watermarkSettings.location.position === pos && styles.positionButtonActive
                          ]}
                          onPress={() => setWatermarkSettings({
                            ...watermarkSettings,
                            location: { ...watermarkSettings.location, position: pos }
                          })}
                        >
                          <Text style={[
                            styles.positionButtonText,
                            watermarkSettings.location.position === pos && styles.positionButtonTextActive
                          ]}>
                            {pos.replace('-', ' ')}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                )}
              </View>

              <View style={styles.watermarkSection}>
                <Text style={styles.watermarkTitle}>Username</Text>
                <View style={styles.watermarkRow}>
                  <Text style={styles.watermarkLabel}>Show on photos</Text>
                  <Switch
                    value={watermarkSettings.username.enabled}
                    onValueChange={(val) => setWatermarkSettings({
                      ...watermarkSettings,
                      username: { ...watermarkSettings.username, enabled: val }
                    })}
                    trackColor={{ false: Colors.outline, true: Colors.primary }}
                  />
                </View>
                {watermarkSettings.username.enabled && (
                  <View style={styles.positionSelector}>
                    <Text style={styles.positionLabel}>Position:</Text>
                    <View style={styles.positionGrid}>
                      {(['top-left', 'top-right', 'bottom-left', 'bottom-right'] as WatermarkPosition[]).map((pos) => (
                        <Pressable
                          key={pos}
                          style={[
                            styles.positionButton,
                            watermarkSettings.username.position === pos && styles.positionButtonActive
                          ]}
                          onPress={() => setWatermarkSettings({
                            ...watermarkSettings,
                            username: { ...watermarkSettings.username, position: pos }
                          })}
                        >
                          <Text style={[
                            styles.positionButtonText,
                            watermarkSettings.username.position === pos && styles.positionButtonTextActive
                          ]}>
                            {pos.replace('-', ' ')}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <Pressable
                style={[styles.modalButton, styles.modalButtonOutline]}
                onPress={() => setShowWatermarkModal(false)}
              >
                <Text style={styles.modalButtonTextOutline}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={saveWatermarkSettings}
              >
                <Text style={styles.modalButtonText}>Save Settings</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showAnnouncementSettingsModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Announcement Settings</Text>
              <Pressable onPress={() => setShowAnnouncementSettingsModal(false)}>
                <X size={24} color={Colors.textPrimary} />
              </Pressable>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalDescription}>
                Configure announcement module visibility and user permissions. Superusers can always send to all projects.
              </Text>

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Enable Announcements Module</Text>
                <Switch
                  value={announcementSettings.enabled}
                  onValueChange={async (val) => {
                    await updateSettings({ ...announcementSettings, enabled: val });
                  }}
                  trackColor={{ false: Colors.outline, true: Colors.primary }}
                />
              </View>

              {announcementSettings.enabled && (
                <>
                  <View style={styles.dividerLine} />
                  <Text style={styles.sectionLabel}>Current Permissions</Text>
                  <Text style={styles.helperText}>
                    Manage announcement permissions in User Management. The following users have custom permissions:
                  </Text>

                  {announcementSettings.permissions.length === 0 ? (
                    <View style={styles.emptyState}>
                      <Text style={styles.emptyStateText}>
                        No custom permissions set. By default:
                        {`\n`}• Superusers can send to all projects
                        {`\n`}• Admins can create announcements
                        {`\n`}• Standard users can only receive
                      </Text>
                    </View>
                  ) : (
                    announcementSettings.permissions.map((perm, index) => (
                      <View key={index} style={styles.permissionCard}>
                        <Text style={styles.permissionUser}>User ID: {perm.userId}</Text>
                        <View style={styles.permissionRow}>
                          <Text style={styles.permissionLabel}>Can Create:</Text>
                          <Text style={[styles.permissionValue, perm.canCreateAnnouncements && styles.permissionEnabled]}>
                            {perm.canCreateAnnouncements ? 'Yes' : 'No'}
                          </Text>
                        </View>
                        <View style={styles.permissionRow}>
                          <Text style={styles.permissionLabel}>Send to All Projects:</Text>
                          <Text style={[styles.permissionValue, perm.canSendToAllProjects && styles.permissionEnabled]}>
                            {perm.canSendToAllProjects ? 'Yes' : 'No'}
                          </Text>
                        </View>
                        {perm.allowedProjectIds.length > 0 && (
                          <View style={styles.permissionRow}>
                            <Text style={styles.permissionLabel}>Allowed Projects:</Text>
                            <Text style={styles.permissionValue}>
                              {perm.allowedProjectIds.length} project(s)
                            </Text>
                          </View>
                        )}
                      </View>
                    ))
                  )}

                  <View style={styles.infoBox}>
                    <Text style={styles.infoText}>
                      💡 To add or modify permissions, go to User Management and edit the specific user.
                    </Text>
                  </View>
                </>
              )}
            </ScrollView>

            <View style={styles.modalFooter}>
              <Pressable
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => setShowAnnouncementSettingsModal(false)}
              >
                <Text style={styles.modalButtonText}>Done</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <GroupManagementModal 
        visible={showGroupManagementModal} 
        onClose={() => setShowGroupManagementModal(false)} 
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
  profileCard: {
    marginBottom: Spacing.xl,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: `${Colors.primary}20`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  profileEmail: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  profileRole: {
    fontSize: 12,
    color: Colors.primary,
    textTransform: 'capitalize' as const,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    marginTop: Spacing.lg,
  },
  menuItem: {
    marginBottom: Spacing.md,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  menuItemText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  menuItemTextContainer: {
    flex: 1,
  },
  menuItemSubtext: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  infoCard: {
    marginBottom: Spacing.md,
  },
  infoLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  infoValue: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  logoutItem: {
    marginTop: Spacing.xl,
  },
  logoutText: {
    color: Colors.danger,
  },
  version: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xxl,
  },
  languageCard: {
    marginBottom: Spacing.md,
  },
  languageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  languageTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  languageSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  languageOptions: {
    gap: Spacing.sm,
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.outline,
    backgroundColor: Colors.surface,
  },
  languageOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  languageOptionName: {
    fontSize: 16,
    fontWeight: '500' as const,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  languageOptionNative: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  languageOptionTextActive: {
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  languageCheckmark: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primary,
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
    maxWidth: 600,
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
    maxHeight: 500,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    flex: 1,
  },
  modalDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
    lineHeight: 20,
  },
  watermarkSection: {
    marginBottom: Spacing.xl,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  watermarkTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  watermarkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  watermarkLabel: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  positionSelector: {
    marginTop: Spacing.md,
  },
  positionLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  positionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  positionButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.outline,
    backgroundColor: Colors.surface,
    minWidth: 100,
  },
  positionButtonActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  positionButtonText: {
    fontSize: 12,
    color: Colors.textPrimary,
    textAlign: 'center',
    textTransform: 'capitalize' as const,
  },
  positionButtonTextActive: {
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  modalButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonOutline: {
    borderWidth: 1,
    borderColor: Colors.outline,
    backgroundColor: Colors.surface,
  },
  modalButtonPrimary: {
    backgroundColor: Colors.primary,
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.surface,
  },
  modalButtonTextOutline: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  timeoutOptions: {
    gap: Spacing.md,
  },
  timeoutOption: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.outline,
    backgroundColor: Colors.surface,
  },
  timeoutOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  timeoutOptionText: {
    fontSize: 16,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  timeoutOptionTextActive: {
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  warningBox: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: `${Colors.warning}15`,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.warning,
  },
  warningText: {
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  dividerLine: {
    height: 1,
    backgroundColor: Colors.outline,
    marginVertical: Spacing.lg,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  helperText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    lineHeight: 20,
  },
  emptyState: {
    padding: Spacing.lg,
    backgroundColor: Colors.muted,
    borderRadius: 8,
    marginVertical: Spacing.md,
  },
  emptyStateText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  permissionCard: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  permissionUser: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  permissionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  permissionLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  permissionValue: {
    fontSize: 13,
    color: Colors.textPrimary,
    fontWeight: '500' as const,
  },
  permissionEnabled: {
    color: Colors.success,
    fontWeight: '600' as const,
  },
  infoBox: {
    backgroundColor: `${Colors.info}15`,
    borderRadius: 8,
    padding: Spacing.md,
    marginTop: Spacing.lg,
    borderLeftWidth: 3,
    borderLeftColor: Colors.info,
  },
  infoText: {
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
});

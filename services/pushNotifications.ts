import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { doc, setDoc, collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { getFirebaseDb, isFirebaseConfigured } from '@/config/firebase';

export type NotificationType = 
  | 'defect_assigned'
  | 'defect_status_changed'
  | 'task_overdue'
  | 'daily_report_reminder'
  | 'sync_complete'
  | 'announcement'
  | 'safety_alert'
  | 'design_issue_assigned';

export type NotificationData = {
  type: NotificationType;
  id: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  userId?: string;
  priority?: 'default' | 'high' | 'max';
};

Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const priority = notification.request.content.data?.priority || 'default';
    
    return {
      shouldShowAlert: true,
      shouldPlaySound: priority === 'high' || priority === 'max',
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    };
  },
});

export async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (Platform.OS === 'web') {
    console.log('Push notifications not supported on web');
    return null;
  }

  if (!Device.isDevice) {
    console.log('Push notifications only work on physical devices');
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Push notification permission not granted');
    return null;
  }

  try {
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    const token = (
      await Notifications.getExpoPushTokenAsync({
        projectId,
      })
    ).data;
    
    console.log('Expo Push Token:', token);

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#1F6FEB',
        sound: 'default',
        enableVibrate: true,
        showBadge: true,
      });

      await Notifications.setNotificationChannelAsync('high-priority', {
        name: 'High Priority',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 500, 250, 500],
        lightColor: '#FF0000',
        sound: 'default',
        enableVibrate: true,
        showBadge: true,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      });
    }

    return token;
  } catch (error) {
    console.error('Failed to get push token:', error);
    return null;
  }
}

export async function savePushTokenToFirebase(
  userId: string, 
  token: string
): Promise<void> {
  if (!isFirebaseConfigured()) {
    console.log('Firebase not configured, skipping token save');
    return;
  }

  try {
    const db = getFirebaseDb();
    await setDoc(doc(db, 'pushTokens', userId), {
      token,
      userId,
      platform: Platform.OS,
      deviceName: Device.modelName || 'Unknown',
      updatedAt: new Date().toISOString(),
    });
    console.log('Push token saved to Firebase');
  } catch (error) {
    console.error('Failed to save push token:', error);
  }
}

export async function scheduleLocalNotification(
  notificationData: NotificationData,
  delayInSeconds: number = 0
): Promise<string> {
  const channelId = notificationData.priority === 'high' || notificationData.priority === 'max'
    ? 'high-priority'
    : 'default';

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: notificationData.title,
      body: notificationData.body,
      data: {
        ...notificationData.data,
        type: notificationData.type,
        id: notificationData.id,
      },
      sound: notificationData.priority === 'high' || notificationData.priority === 'max',
      priority: notificationData.priority === 'max' 
        ? Notifications.AndroidNotificationPriority.MAX
        : notificationData.priority === 'high'
        ? Notifications.AndroidNotificationPriority.HIGH
        : Notifications.AndroidNotificationPriority.DEFAULT,
      ...(Platform.OS === 'android' && { channelId }),
    },
    trigger: delayInSeconds > 0 ? {
      seconds: delayInSeconds,
      channelId,
    } as Notifications.TimeIntervalTriggerInput : null,
  });

  return id;
}

export async function sendPushNotificationToUser(
  userId: string,
  notificationData: NotificationData
): Promise<void> {
  if (!isFirebaseConfigured()) {
    console.log('Firebase not configured, sending local notification');
    await scheduleLocalNotification(notificationData);
    return;
  }

  try {
    const db = getFirebaseDb();
    const tokenDoc = await getDocs(
      query(collection(db, 'pushTokens'), where('userId', '==', userId))
    );

    if (tokenDoc.empty) {
      console.log('No push token found for user');
      return;
    }

    const tokens = tokenDoc.docs.map(doc => doc.data().token);

    await addDoc(collection(db, 'notifications'), {
      ...notificationData,
      tokens,
      createdAt: new Date().toISOString(),
      sent: false,
    });

    console.log(`Notification queued for user ${userId}`);
  } catch (error) {
    console.error('Failed to send push notification:', error);
    throw error;
  }
}

export async function sendBulkNotifications(
  userIds: string[],
  notificationData: Omit<NotificationData, 'userId'>
): Promise<void> {
  if (!isFirebaseConfigured()) {
    console.log('Firebase not configured, cannot send bulk notifications');
    return;
  }

  try {
    const db = getFirebaseDb();
    const tokensSnapshot = await getDocs(
      query(collection(db, 'pushTokens'), where('userId', 'in', userIds))
    );

    if (tokensSnapshot.empty) {
      console.log('No push tokens found for users');
      return;
    }

    const tokens = tokensSnapshot.docs.map(doc => doc.data().token);

    await addDoc(collection(db, 'notifications'), {
      ...notificationData,
      tokens,
      userIds,
      createdAt: new Date().toISOString(),
      sent: false,
      bulk: true,
    });

    console.log(`Bulk notification queued for ${userIds.length} users`);
  } catch (error) {
    console.error('Failed to send bulk notifications:', error);
    throw error;
  }
}

export async function cancelNotification(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function getBadgeCount(): Promise<number> {
  return await Notifications.getBadgeCountAsync();
}

export async function setBadgeCount(count: number): Promise<void> {
  await Notifications.setBadgeCountAsync(count);
}

export async function dismissAllNotifications(): Promise<void> {
  await Notifications.dismissAllNotificationsAsync();
}

export function addNotificationReceivedListener(
  callback: (notification: Notifications.Notification) => void
): Notifications.Subscription {
  return Notifications.addNotificationReceivedListener(callback);
}

export function addNotificationResponseListener(
  callback: (response: Notifications.NotificationResponse) => void
): Notifications.Subscription {
  return Notifications.addNotificationResponseReceivedListener(callback);
}

export async function scheduleDailyReportReminder(hour: number = 16): Promise<string> {
  const now = new Date();
  const scheduledTime = new Date();
  scheduledTime.setHours(hour, 0, 0, 0);

  if (scheduledTime <= now) {
    scheduledTime.setDate(scheduledTime.getDate() + 1);
  }

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Daily Report Reminder',
      body: "Don't forget to submit your daily progress report!",
      data: { type: 'daily_report_reminder' },
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute: 0,
      repeats: true,
    } as Notifications.DailyTriggerInput,
  });

  console.log('Daily report reminder scheduled');
  return id;
}

export async function scheduleTaskOverdueReminder(
  taskId: string,
  taskTitle: string,
  dueDate: Date
): Promise<string | null> {
  const now = new Date();
  if (dueDate <= now) {
    console.log('Task is already overdue, sending immediate notification');
    return await scheduleLocalNotification({
      type: 'task_overdue',
      id: taskId,
      title: 'Task Overdue',
      body: `"${taskTitle}" is now overdue!`,
      priority: 'high',
    });
  }

  const secondsUntilDue = Math.floor((dueDate.getTime() - now.getTime()) / 1000);

  return await scheduleLocalNotification({
    type: 'task_overdue',
    id: taskId,
    title: 'Task Due Soon',
    body: `"${taskTitle}" is due now!`,
    priority: 'high',
  }, secondsUntilDue);
}

export const NotificationTemplates = {
  defectAssigned: (defectTitle: string, assignedBy: string): NotificationData => ({
    type: 'defect_assigned',
    id: Date.now().toString(),
    title: 'New Defect Assigned',
    body: `${assignedBy} assigned you: "${defectTitle}"`,
    priority: 'high',
  }),

  defectStatusChanged: (defectTitle: string, newStatus: string): NotificationData => ({
    type: 'defect_status_changed',
    id: Date.now().toString(),
    title: 'Defect Status Updated',
    body: `"${defectTitle}" is now ${newStatus}`,
    priority: 'default',
  }),

  designIssueAssigned: (issueNumber: string, assignedBy: string): NotificationData => ({
    type: 'design_issue_assigned',
    id: Date.now().toString(),
    title: 'Design Issue Assigned',
    body: `${assignedBy} assigned you RFI ${issueNumber}`,
    priority: 'high',
  }),

  safetyAlert: (alertTitle: string, severity: string): NotificationData => ({
    type: 'safety_alert',
    id: Date.now().toString(),
    title: 'Safety Alert',
    body: `${severity.toUpperCase()}: ${alertTitle}`,
    priority: 'max',
  }),

  announcement: (title: string, preview: string): NotificationData => ({
    type: 'announcement',
    id: Date.now().toString(),
    title,
    body: preview,
    priority: 'default',
  }),

  syncComplete: (itemCount: number): NotificationData => ({
    type: 'sync_complete',
    id: Date.now().toString(),
    title: 'Sync Complete',
    body: `Successfully synced ${itemCount} item(s)`,
    priority: 'default',
  }),
};

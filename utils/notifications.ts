import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotifications(): Promise<string | null> {
  if (Platform.OS === 'web') {
    console.log('Push notifications not available on web');
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Push notification permission denied');
    return null;
  }

  const token = (await Notifications.getExpoPushTokenAsync()).data;
  console.log('Push notification token:', token);
  
  return token;
}

export async function scheduleLocalNotification(
  title: string,
  body: string,
  delayInSeconds: number = 0
): Promise<string> {
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: true,
    },
    trigger: delayInSeconds > 0 ? {
      seconds: delayInSeconds,
    } as Notifications.TimeIntervalTriggerInput : null,
  });

  return id;
}

export async function cancelNotification(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export type NotificationTrigger = 
  | { type: 'defect_assigned'; defectId: string }
  | { type: 'task_overdue'; taskId: string }
  | { type: 'daily_report_reminder' }
  | { type: 'sync_complete'; itemCount: number };

export async function sendContextualNotification(
  trigger: NotificationTrigger
): Promise<void> {
  let title = '';
  let body = '';

  switch (trigger.type) {
    case 'defect_assigned':
      title = 'New Defect Assigned';
      body = 'You have been assigned a new defect. Tap to view details.';
      break;
    case 'task_overdue':
      title = 'Task Overdue';
      body = 'You have an overdue task that requires attention.';
      break;
    case 'daily_report_reminder':
      title = 'Daily Report Reminder';
      body = 'Don\'t forget to submit your daily report.';
      break;
    case 'sync_complete':
      title = 'Sync Complete';
      body = `Successfully synced ${trigger.itemCount} item(s).`;
      break;
  }

  await scheduleLocalNotification(title, body);
}

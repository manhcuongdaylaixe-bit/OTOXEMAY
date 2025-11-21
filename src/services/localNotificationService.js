import notifee, { AndroidImportance, AuthorizationStatus, TriggerType } from '@notifee/react-native';
import { Platform } from 'react-native';

class LocalNotificationService {
  constructor() {
    this.channelId = 'default-channel';
    this.initialize();
  }

  async initialize() {
    try {
      if (Platform.OS === 'android') {
        await notifee.createChannel({
          id: this.channelId,
          name: 'Default Channel',
          importance: AndroidImportance.HIGH,
          sound: 'default',
          vibration: true,
        });
      }
      await this.requestPermission();
    } catch (error) {
      console.error('Error initializing local notification:', error);
    }
  }

  async requestPermission() {
    try {
      const settings = await notifee.requestPermission();
      
      if (settings.authorizationStatus >= AuthorizationStatus.AUTHORIZED) {
        console.log('✅ Local notification permission granted');
        return true;
      } else {
        console.log('❌ Local notification permission denied');
        return false;
      }
    } catch (error) {
      console.error('Error requesting permission:', error);
      return false;
    }
  }

  async showNotification({ title, body, data = {} }) {
    try {
      await notifee.displayNotification({
        title,
        body,
        data,
        android: {
          channelId: this.channelId,
          smallIcon: 'ic_launcher',
          importance: AndroidImportance.HIGH,
          pressAction: {
            id: 'default',
          },
        },
        ios: {
          sound: 'default',
          foregroundPresentationOptions: {
            alert: true,
            badge: true,
            sound: true,
          },
        },
      });
      console.log('✅ Notification displayed:', title);
    } catch (error) {
      console.error('Error showing notification:', error);
    }
  }

  async scheduleNotification({ id, title, body, data = {}, timestamp }) {
    try {
      const trigger = {
        type: TriggerType.TIMESTAMP,
        timestamp,
      };

      await notifee.createTriggerNotification(
        {
          id,
          title,
          body,
          data,
          android: {
            channelId: this.channelId,
            smallIcon: 'ic_launcher',
            importance: AndroidImportance.HIGH,
            pressAction: {
              id: 'default',
            },
          },
          ios: {
            sound: 'default',
          },
        },
        trigger,
      );
      console.log('✅ Notification scheduled:', title, 'at', new Date(timestamp));
    } catch (error) {
      console.error('Error scheduling notification:', error);
    }
  }

  async cancelNotification(notificationId) {
    try {
      await notifee.cancelNotification(notificationId);
      console.log('✅ Notification cancelled:', notificationId);
    } catch (error) {
      console.error('Error cancelling notification:', error);
    }
  }

  async cancelAllNotifications() {
    try {
      await notifee.cancelAllNotifications();
      console.log('✅ All notifications cancelled');
    } catch (error) {
      console.error('Error cancelling all notifications:', error);
    }
  }

  setupHandlers(onNotificationPress, onNotificationActionPress) {
    notifee.onForegroundEvent(async ({ type, detail }) => {
      if (type === 1) { // EventType.PRESS
        console.log('📱 Notification pressed (foreground):', detail.notification?.data);
        if (onNotificationPress) {
          onNotificationPress(detail.notification);
        }
      }
      
      if (type === 2) { // EventType.ACTION_PRESS
        console.log('📱 Notification action pressed:', detail.pressAction);
        if (onNotificationActionPress) {
          onNotificationActionPress(detail.notification, detail.pressAction);
        }
      }
    });

    // Get initial notification (when app opened from killed state)
    notifee.getInitialNotification().then(initial => {
      if (initial && initial.notification) {
        console.log('📱 App opened from notification:', initial.notification.data);
        if (onNotificationPress) {
          // Delay to ensure navigation is ready
          setTimeout(() => onNotificationPress(initial.notification), 1000);
        }
      }
    });
  }
}

export default new LocalNotificationService();
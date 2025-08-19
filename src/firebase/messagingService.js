import messaging from '@react-native-firebase/messaging';
import { Alert, Platform, PermissionsAndroid } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

class MessagingService {
  constructor() {
    this.messaging = messaging();
  }

  // Request permission for notifications
  async requestPermission() {
    try {
      if (Platform.OS === 'android') {
        if (Platform.Version >= 33) {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          );
          return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
        return true;
      } else {
        const authStatus = await this.messaging.requestPermission();
        const enabled =
          authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
          authStatus === messaging.AuthorizationStatus.PROVISIONAL;
        return enabled;
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }

  // Get FCM token
  async getFCMToken() {
    try {
      const hasPermission = await this.requestPermission();
      if (!hasPermission) {
        console.log('Notification permission denied');
        return null;
      }

      const token = await this.messaging.getToken();
      console.log('FCM Token:', token);
      
      // Save token to AsyncStorage
      await AsyncStorage.setItem('fcm_token', token);
      
      return token;
    } catch (error) {
      console.error('Error getting FCM token:', error);
      return null;
    }
  }

  // Listen for token refresh
  onTokenRefresh(callback) {
    return this.messaging.onTokenRefresh(callback);
  }

  // Handle background messages
  setBackgroundMessageHandler(handler) {
    messaging().setBackgroundMessageHandler(handler);
  }

  // Listen for foreground messages
  onMessage(callback) {
    return this.messaging.onMessage(callback);
  }

  // Handle notification open app
  onNotificationOpenedApp(callback) {
    return this.messaging.onNotificationOpenedApp(callback);
  }

  // Get initial notification (when app opened from killed state)
  async getInitialNotification() {
    try {
      const remoteMessage = await this.messaging.getInitialNotification();
      return remoteMessage;
    } catch (error) {
      console.error('Error getting initial notification:', error);
      return null;
    }
  }

  // Subscribe to a topic
  async subscribeToTopic(topic) {
    try {
      await this.messaging.subscribeToTopic(topic);
      console.log(`Subscribed to topic: ${topic}`);
    } catch (error) {
      console.error(`Error subscribing to topic ${topic}:`, error);
    }
  }

  // Unsubscribe from a topic
  async unsubscribeFromTopic(topic) {
    try {
      await this.messaging.unsubscribeFromTopic(topic);
      console.log(`Unsubscribed from topic: ${topic}`);
    } catch (error) {
      console.error(`Error unsubscribing from topic ${topic}:`, error);
    }
  }

  // Send notification to server (you'll need your own backend API)
  async sendNotificationToServer(token, title, body, data = {}) {
    try {
      // Replace with your server endpoint
      const response = await fetch('YOUR_SERVER_ENDPOINT/send-notification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer YOUR_SERVER_KEY',
        },
        body: JSON.stringify({
          to: token,
          notification: {
            title,
            body,
          },
          data,
        }),
      });

      const result = await response.json();
      console.log('Notification sent:', result);
      return result;
    } catch (error) {
      console.error('Error sending notification:', error);
      throw error;
    }
  }

  // Send notification to multiple tokens
  async sendNotificationToMultipleTokens(tokens, title, body, data = {}) {
    try {
      const response = await fetch('YOUR_SERVER_ENDPOINT/send-multicast', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer YOUR_SERVER_KEY',
        },
        body: JSON.stringify({
          registration_ids: tokens,
          notification: {
            title,
            body,
          },
          data,
        }),
      });

      const result = await response.json();
      console.log('Multicast notification sent:', result);
      return result;
    } catch (error) {
      console.error('Error sending multicast notification:', error);
      throw error;
    }
  }

  // Handle notification display in foreground
  displayNotification(remoteMessage) {
    if (remoteMessage.notification) {
      Alert.alert(
        remoteMessage.notification.title || 'Notification',
        remoteMessage.notification.body || 'You have a new message',
        [
          {
            text: 'OK',
            onPress: () => {
              // Handle notification action
              if (remoteMessage.data) {
                console.log('Notification data:', remoteMessage.data);
              }
            },
          },
        ],
      );
    }
  }

  // Initialize messaging service
  async initialize() {
    try {
      // Get FCM token
      const token = await this.getFCMToken();
      
      // Listen for token refresh
      this.onTokenRefresh(async (token) => {
        console.log('FCM Token refreshed:', token);
        await AsyncStorage.setItem('fcm_token', token);
        // Send updated token to your server
      });

      // Handle foreground messages
      this.onMessage((remoteMessage) => {
        console.log('Foreground message received:', remoteMessage);
        this.displayNotification(remoteMessage);
      });

      // Handle notification opened app
      this.onNotificationOpenedApp((remoteMessage) => {
        console.log('Notification opened app:', remoteMessage);
        // Navigate to specific screen based on notification data
      });

      // Check if app was opened from a notification (killed state)
      const initialNotification = await this.getInitialNotification();
      if (initialNotification) {
        console.log('App opened from notification:', initialNotification);
        // Handle initial notification
      }

      return token;
    } catch (error) {
      console.error('Error initializing messaging service:', error);
      return null;
    }
  }
}

// Export singleton instance
export default new MessagingService();

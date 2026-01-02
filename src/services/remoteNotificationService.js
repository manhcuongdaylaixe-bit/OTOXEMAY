import messaging from '@react-native-firebase/messaging';
import { Platform, PermissionsAndroid } from 'react-native';
import { setFCMToken } from '../storage';
import localNotificationService from './localNotificationService';
import AuthApiService from './AuthApiService';

class RemoteNotificationService {
  constructor() {
    this.messaging = messaging();
  }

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

  async getFCMToken() {
    try {
      const hasPermission = await this.requestPermission();
      if (!hasPermission) {
        console.log('Notification permission denied');
        return null;
      }

      const token = await this.messaging.getToken();
      console.log('FCM Token:', token);
      
      // Save token locally
      setFCMToken(token);
      
      // Update token on backend if user is authenticated
      try {
        if (AuthApiService.isAuthenticated()) {
          await AuthApiService.updateFcmToken(token);
        }
      } catch (error) {
        console.error('Failed to update FCM token on backend:', error);
        // Don't fail the whole operation if backend update fails
      }
      
      return token;
    } catch (error) {
      console.error('Error getting FCM token:', error);
      return null;
    }
  }

  onTokenRefresh(callback) {
    return this.messaging.onTokenRefresh(callback);
  }

  setBackgroundMessageHandler() {
    messaging().setBackgroundMessageHandler(async remoteMessage => {
      console.log('Background message received:', remoteMessage);
      
      await localNotificationService.showNotification({
        title: remoteMessage.notification?.title || 'Thông báo',
        body: remoteMessage.notification?.body || '',
        data: remoteMessage.data,
      });
    });
  }

  onForegroundMessage(callback) {
    return this.messaging.onMessage(async remoteMessage => {
      console.log('Foreground message received:', remoteMessage);
      
      await localNotificationService.showNotification({
        title: remoteMessage.notification?.title || 'Thông báo',
        body: remoteMessage.notification?.body || '',
        data: remoteMessage.data,
      });
      
      if (callback) {
        callback(remoteMessage);
      }
    });
  }

  async subscribeToTopic(topic) {
    try {
      await this.messaging.subscribeToTopic(topic);
      console.log(`Subscribed to topic: ${topic}`);
    } catch (error) {
      console.error(`Error subscribing to topic ${topic}:`, error);
    }
  }

  async unsubscribeFromTopic(topic) {
    try {
      await this.messaging.unsubscribeFromTopic(topic);
      console.log(`Unsubscribed from topic: ${topic}`);
    } catch (error) {
      console.error(`Error unsubscribing from topic ${topic}:`, error);
    }
  }

  async initialize() {
    try {
      this.setBackgroundMessageHandler();
      
      const token = await this.getFCMToken();
      
      this.onTokenRefresh(async (token) => {
        console.log('FCM Token refreshed:', token);
        setFCMToken(token);
        
        // Update token on backend if user is authenticated
        try {
          if (AuthApiService.isAuthenticated()) {
            await AuthApiService.updateFcmToken(token);
          }
        } catch (error) {
          console.error('Failed to update refreshed FCM token on backend:', error);
        }
      });

      this.onForegroundMessage();

      return token;
    } catch (error) {
      console.error('Error initializing remote notification service:', error);
      return null;
    }
  }
}

export default new RemoteNotificationService();
/**
 * FCM Service
 * Quản lý Firebase Cloud Messaging: permissions, token, topics, handlers
 */

import messaging, {
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';
import {Platform, Alert} from 'react-native';
import {storage} from '../../storage';
import {NotificationPayload} from '../models/notification.types';

// Storage keys
const FCM_TOKEN_KEY = 'fcm_token';
const FCM_PERMISSION_REQUESTED_KEY = 'fcm_permission_requested';
const LAST_TOKEN_REFRESH_KEY = 'fcm_token_last_refresh';

export class FCMService {
  private static instance: FCMService;
  private fcmToken: string | null = null;

  private constructor() {}

  public static getInstance(): FCMService {
    if (!FCMService.instance) {
      FCMService.instance = new FCMService();
    }
    return FCMService.instance;
  }

  /**
   * Initialize FCM: request permissions, get token, setup handlers
   */
  async initialize(): Promise<void> {
    console.log('[FCM] Initializing...');

    try {
      // Request permissions
      const hasPermission = await this.requestPermission();
      if (!hasPermission) {
        console.log('[FCM] Permission denied');
        return;
      }

      // Get FCM token
      await this.getFCMToken();

      // Setup message handlers
      this.setupMessageHandlers();

      // Setup token refresh handler
      this.setupTokenRefreshHandler();

      console.log('[FCM] ✓ Initialized successfully');
    } catch (error) {
      console.error('[FCM] Initialization error:', error);
    }
  }

  /**
   * Request notification permissions (iOS requires explicit request)
   */
  async requestPermission(): Promise<boolean> {
    try {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        console.log('[FCM] Permission granted:', authStatus);
        storage.set(FCM_PERMISSION_REQUESTED_KEY, true);
      } else {
        console.log('[FCM] Permission denied:', authStatus);
      }

      return enabled;
    } catch (error) {
      console.error('[FCM] Permission request error:', error);
      return false;
    }
  }

  /**
   * Get FCM token (or refresh if needed)
   */
  async getFCMToken(forceRefresh: boolean = false): Promise<string | null> {
    try {
      // Check if we need to refresh
      const lastRefresh = storage.getNumber(LAST_TOKEN_REFRESH_KEY) || 0;
      const now = Date.now();
      const hoursSinceRefresh = (now - lastRefresh) / (1000 * 60 * 60);

      if (this.fcmToken && !forceRefresh && hoursSinceRefresh < 24) {
        return this.fcmToken;
      }

      // Get token from Firebase
      const token = await messaging().getToken();
      console.log('[FCM] Token obtained:', token.substring(0, 20) + '...');

      // Save token
      this.fcmToken = token;
      storage.set(FCM_TOKEN_KEY, token);
      storage.set(LAST_TOKEN_REFRESH_KEY, now);

      // TODO: Send token to backend
      await this.sendTokenToServer(token);

      return token;
    } catch (error) {
      console.error('[FCM] Get token error:', error);
      return null;
    }
  }

  /**
   * Setup foreground message handler
   */
  private setupMessageHandlers(): void {
    // Foreground messages
    messaging().onMessage(async (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => {
      console.log('[FCM] Foreground message received:', remoteMessage);
      await this.handleForegroundMessage(remoteMessage);
    });

    // Background/Quit state messages are handled in index.js setBackgroundMessageHandler
  }

  /**
   * Handle foreground message - display using Notifee
   * Note: displayNotification will be imported when notifee.ts is created
   */
  private async handleForegroundMessage(
    remoteMessage: FirebaseMessagingTypes.RemoteMessage,
  ): Promise<void> {
    try {
      const {notification, data} = remoteMessage;

      if (!notification) {
        console.log('[FCM] Data-only message, handling...');
        if (data) {
          await this.handleDataOnlyMessage(data);
        }
        return;
      }

      // Will use displayNotification from notifee service
      console.log('[FCM] Would display notification:', notification);
      
      // TODO: Call displayNotification(payload) when notifee service is ready
    } catch (error) {
      console.error('[FCM] Handle foreground message error:', error);
    }
  }

  /**
   * Handle data-only message (no notification payload)
   */
  private async handleDataOnlyMessage(data: Record<string, any>): Promise<void> {
    console.log('[FCM] Handling data-only message:', data);
    // TODO: Parse and display using Notifee
  }

  /**
   * Setup token refresh handler
   */
  private setupTokenRefreshHandler(): void {
    messaging().onTokenRefresh(async token => {
      console.log('[FCM] Token refreshed:', token.substring(0, 20) + '...');
      this.fcmToken = token;
      storage.set(FCM_TOKEN_KEY, token);
      storage.set(LAST_TOKEN_REFRESH_KEY, Date.now());
      await this.sendTokenToServer(token);
    });
  }

  /**
   * Send FCM token to backend
   */
  private async sendTokenToServer(token: string): Promise<void> {
    try {
      console.log('[FCM] Would send token to server:', token.substring(0, 20) + '...');
      // TODO: Implement API call to backend
    } catch (error) {
      console.error('[FCM] Send token to server error:', error);
    }
  }

  /**
   * Subscribe to FCM topic
   */
  async subscribeToTopic(topic: string): Promise<void> {
    try {
      await messaging().subscribeToTopic(topic);
      console.log(`[FCM] ✓ Subscribed to topic: ${topic}`);
    } catch (error) {
      console.error(`[FCM] Subscribe to topic error (${topic}):`, error);
    }
  }

  /**
   * Unsubscribe from FCM topic
   */
  async unsubscribeFromTopic(topic: string): Promise<void> {
    try {
      await messaging().unsubscribeFromTopic(topic);
      console.log(`[FCM] ✓ Unsubscribed from topic: ${topic}`);
    } catch (error) {
      console.error(`[FCM] Unsubscribe from topic error (${topic}):`, error);
    }
  }

  /**
   * Delete FCM token
   */
  async deleteToken(): Promise<void> {
    try {
      await messaging().deleteToken();
      this.fcmToken = null;
      storage.delete(FCM_TOKEN_KEY);
      console.log('[FCM] ✓ Token deleted');
    } catch (error) {
      console.error('[FCM] Delete token error:', error);
    }
  }

  /**
   * Get current FCM token from storage
   */
  getStoredToken(): string | null {
    return storage.getString(FCM_TOKEN_KEY) || null;
  }

  /**
   * Check if user has granted notification permission
   */
  async hasPermission(): Promise<boolean> {
    const authStatus = await messaging().hasPermission();
    return (
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL
    );
  }
}

/**
 * Background message handler (must be registered in index.js)
 */
export async function handleBackgroundMessage(
  remoteMessage: FirebaseMessagingTypes.RemoteMessage,
): Promise<void> {
  console.log('[FCM] Background message received:', remoteMessage);
  // TODO: Display using Notifee when service is ready
}

// Export singleton instance
export default FCMService.getInstance();

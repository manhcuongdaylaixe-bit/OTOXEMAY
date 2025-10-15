/**
 * Notifee Service
 * Quản lý hiển thị notifications sử dụng @notifee/react-native
 * Android: channels, importance, actions
 * iOS: categories, sounds, badges
 */

import notifee, {
  AndroidImportance,
  AuthorizationStatus,
  EventType,
  TriggerType,
} from '@notifee/react-native';
import {Platform} from 'react-native';
import {NotificationPayload} from '../models/notification.types';
import {
  ANDROID_CHANNELS,
  IOS_CATEGORIES,
} from '../config/notifications.config';
import {NavigationService} from './navigator';

export class NotifeeService {
  private static instance: NotifeeService;
  private isInitialized = false;

  private constructor() {}

  public static getInstance(): NotifeeService {
    if (!NotifeeService.instance) {
      NotifeeService.instance = new NotifeeService();
    }
    return NotifeeService.instance;
  }

  /**
   * Initialize Notifee: create channels (Android), categories (iOS)
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    console.log('[Notifee] Initializing...');

    try {
      // Request permissions
      await this.requestPermissions();

      // Setup channels and categories
      if (Platform.OS === 'android') {
        await this.createAndroidChannels();
      } else {
        await this.createIOSCategories();
      }

      // Setup notification event handlers
      this.setupEventHandlers();

      this.isInitialized = true;
      console.log('[Notifee] ✓ Initialized successfully');
    } catch (error) {
      console.error('[Notifee] Initialization error:', error);
    }
  }

  /**
   * Request notification permissions
   */
  async requestPermissions(): Promise<boolean> {
    try {
      const settings = await notifee.requestPermission();
      const granted =
        settings.authorizationStatus === AuthorizationStatus.AUTHORIZED ||
        settings.authorizationStatus === AuthorizationStatus.PROVISIONAL;

      console.log('[Notifee] Permission status:', settings.authorizationStatus);
      return granted;
    } catch (error) {
      console.error('[Notifee] Request permission error:', error);
      return false;
    }
  }

  /**
   * Create Android notification channels
   */
  private async createAndroidChannels(): Promise<void> {
    console.log('[Notifee] Creating Android channels...');

    for (const channelConfig of ANDROID_CHANNELS) {
      await notifee.createChannel({
        id: channelConfig.id,
        name: channelConfig.name,
        importance: this.mapImportance(channelConfig.importance),
        sound: channelConfig.sound,
        vibration: channelConfig.vibration,
        lights: channelConfig.lights,
        badge: channelConfig.badge,
      });
      console.log(`[Notifee] ✓ Channel created: ${channelConfig.id}`);
    }
  }

  /**
   * Map importance string to AndroidImportance enum
   */
  private mapImportance(importance: string): AndroidImportance {
    switch (importance) {
      case 'high':
        return AndroidImportance.HIGH;
      case 'low':
        return AndroidImportance.LOW;
      case 'min':
        return AndroidImportance.MIN;
      default:
        return AndroidImportance.DEFAULT;
    }
  }

  /**
   * Create iOS categories with actions
   */
  private async createIOSCategories(): Promise<void> {
    console.log('[Notifee] Creating iOS categories...');

    for (const categoryConfig of IOS_CATEGORIES) {
      await notifee.setNotificationCategories([
        {
          id: categoryConfig.id,
          actions: categoryConfig.actions.map(action => ({
            id: action.id,
            title: action.title,
            foreground: action.foreground,
          })),
        },
      ]);
      console.log(`[Notifee] ✓ Category created: ${categoryConfig.id}`);
    }
  }

  /**
   * Setup event handlers for notification interactions
   */
  private setupEventHandlers(): void {
    // Foreground event handler
    notifee.onForegroundEvent(async ({type, detail}) => {
      console.log('[Notifee] Foreground event:', type, detail);

      switch (type) {
        case EventType.PRESS:
          console.log('[Notifee] Notification pressed:', detail.notification);
          await this.handleNotificationPress(detail.notification);
          break;
        case EventType.ACTION_PRESS:
          console.log('[Notifee] Action pressed:', detail.pressAction);
          await this.handleActionPress(
            detail.pressAction?.id || '',
            detail.notification,
          );
          break;
        case EventType.DISMISSED:
          console.log('[Notifee] Notification dismissed');
          break;
      }
    });

    // Background event handler
    notifee.onBackgroundEvent(async ({type, detail}) => {
      console.log('[Notifee] Background event:', type, detail);

      switch (type) {
        case EventType.PRESS:
          await this.handleNotificationPress(detail.notification);
          break;
        case EventType.ACTION_PRESS:
          await this.handleActionPress(
            detail.pressAction?.id || '',
            detail.notification,
          );
          break;
      }
    });
  }

  /**
   * Handle notification press
   */
  private async handleNotificationPress(notification: any): Promise<void> {
    try {
      const data = notification?.data;
      if (data && data.navigateTo) {
        console.log('[Notifee] Navigate to:', data.navigateTo, data.params);
        // Use NavigationService to handle deep linking
        const navService = NavigationService.getInstance();
        if (navService.isReady()) {
          navService.navigateFromNotification(data.navigateTo, {
            screen: data.navigateTo,
            params: data.params,
          });
        } else {
          console.warn('[Notifee] Navigation service not ready');
        }
      }
    } catch (error) {
      console.error('[Notifee] Handle notification press error:', error);
    }
  }

  /**
   * Handle action button press
   */
  private async handleActionPress(
    actionId: string,
    notification: any,
  ): Promise<void> {
    console.log('[Notifee] Action pressed:', actionId);

    const navService = NavigationService.getInstance();
    const data = notification?.data;

    switch (actionId) {
      case 'PRACTICE_NOW':
        // Navigate to practice screen
        if (navService.isReady()) {
          navService.navigate('StudyScreen');
        }
        break;
      case 'REMIND_LATER':
        // Schedule reminder for 1 hour later
        const oneHourLater = new Date();
        oneHourLater.setHours(oneHourLater.getHours() + 1);
        // Re-schedule notification
        break;
      case 'VIEW_BOOKING':
        // Navigate to booking screen
        if (navService.isReady()) {
          navService.navigate('ScheduleBookScreen', data?.params);
        }
        break;
      case 'CONTINUE':
        // Continue learning
        if (navService.isReady()) {
          navService.navigate('StudyScreen');
        }
        break;
    }
  }

  /**
   * Display notification
   */
  async displayNotification(payload: NotificationPayload): Promise<void> {
    try {
      console.log('[Notifee] Displaying notification:', payload.title);

      // Determine channel based on event type
      const channelId = this.getChannelId(payload.eventName);

      await notifee.displayNotification({
        id: payload.id,
        title: payload.title,
        body: payload.body,
        data: {
          ...payload.data,
          eventName: payload.eventName,
        },
        android: {
          channelId,
          importance: AndroidImportance.HIGH,
          pressAction: {
            id: 'default',
          },
          smallIcon: 'ic_notification', // Must exist in android/app/src/main/res/drawable
          color: '#B91C1C', // COLORS.mainTabExamRed
        },
        ios: {
          categoryId: this.getCategoryId(payload.eventName),
          foregroundPresentationOptions: {
            badge: true,
            sound: true,
            banner: true,
            list: true,
          },
        },
      });

      console.log('[Notifee] ✓ Notification displayed');
    } catch (error) {
      console.error('[Notifee] Display notification error:', error);
    }
  }

  /**
   * Schedule notification
   */
  async scheduleNotification(
    payload: NotificationPayload,
    triggerDate: Date,
  ): Promise<string> {
    try {
      console.log('[Notifee] Scheduling notification for:', triggerDate);

      const channelId = this.getChannelId(payload.eventName);

      const notificationId = await notifee.createTriggerNotification(
        {
          id: payload.id,
          title: payload.title,
          body: payload.body,
          data: {
            ...payload.data,
            eventName: payload.eventName,
          },
          android: {
            channelId,
            importance: AndroidImportance.HIGH,
            pressAction: {
              id: 'default',
            },
            smallIcon: 'ic_notification',
            color: '#B91C1C',
          },
          ios: {
            categoryId: this.getCategoryId(payload.eventName),
          },
        },
        {
          type: TriggerType.TIMESTAMP,
          timestamp: triggerDate.getTime(),
        },
      );

      console.log('[Notifee] ✓ Notification scheduled:', notificationId);
      return notificationId;
    } catch (error) {
      console.error('[Notifee] Schedule notification error:', error);
      throw error;
    }
  }

  /**
   * Cancel notification
   */
  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await notifee.cancelNotification(notificationId);
      console.log('[Notifee] ✓ Notification cancelled:', notificationId);
    } catch (error) {
      console.error('[Notifee] Cancel notification error:', error);
    }
  }

  /**
   * Cancel all notifications
   */
  async cancelAllNotifications(): Promise<void> {
    try {
      await notifee.cancelAllNotifications();
      console.log('[Notifee] ✓ All notifications cancelled');
    } catch (error) {
      console.error('[Notifee] Cancel all notifications error:', error);
    }
  }

  /**
   * Get channel ID based on event name
   */
  private getChannelId(eventName: string): string {
    if (eventName.includes('Reminder')) return 'reminders';
    if (eventName.includes('Inactive')) return 're-engagement';
    if (eventName.includes('Milestone')) return 'milestones';
    if (eventName.includes('BOOKING') || eventName.includes('SCHEDULE'))
      return 'booking';
    return 'default';
  }

  /**
   * Get category ID based on event name (iOS)
   */
  private getCategoryId(eventName: string): string {
    if (eventName.includes('Reminder')) return 'REMINDER';
    if (eventName.includes('BOOKING') || eventName.includes('SCHEDULE'))
      return 'BOOKING';
    if (eventName.includes('Milestone')) return 'MILESTONE';
    return 'default';
  }

  /**
   * Get badge count
   */
  async getBadgeCount(): Promise<number> {
    if (Platform.OS === 'ios') {
      return await notifee.getBadgeCount();
    }
    return 0;
  }

  /**
   * Set badge count
   */
  async setBadgeCount(count: number): Promise<void> {
    if (Platform.OS === 'ios') {
      await notifee.setBadgeCount(count);
    }
  }

  /**
   * Increment badge count
   */
  async incrementBadgeCount(): Promise<void> {
    if (Platform.OS === 'ios') {
      await notifee.incrementBadgeCount();
    }
  }

  /**
   * Decrement badge count
   */
  async decrementBadgeCount(): Promise<void> {
    if (Platform.OS === 'ios') {
      await notifee.decrementBadgeCount();
    }
  }
}

// Export singleton instance
export const notifeeService = NotifeeService.getInstance();

// Export convenience function
export async function displayNotification(
  payload: NotificationPayload,
): Promise<void> {
  await notifeeService.displayNotification(payload);
}

export default notifeeService;

/**
 * Notifications Module Index
 * Export tất cả services, features, config để sử dụng trong app
 */

// Services
export {FCMService} from './services/fcm';
export {NotifeeService} from './services/notifee';
export {SchedulerService} from './services/scheduler';
export {NotificationStorage} from './services/storage';
export {NavigationService} from './services/navigator';

// Features
export {EventEngine} from './features/event-engine';

// Config
export {NOTIFICATION_CONFIG, EVENTS, ANDROID_CHANNELS, IOS_CATEGORIES} from './config/notifications.config';

// Types
export * from './models/notification.types';

// Background handler (for index.js)
export {handleBackgroundMessage} from './services/fcm';

// Main initialization function
import {FCMService} from './services/fcm';
import {NotifeeService} from './services/notifee';
import {EventEngine} from './features/event-engine';
import {AccountType} from './models/notification.types';

/**
 * Initialize notification system
 * Call this in App.tsx after navigation is ready
 */
export async function initializeNotifications(accountType: AccountType = 'STUDENT'): Promise<void> {
  try {
    console.log('[Notifications] Initializing system...');

    // Initialize FCM
    const fcmService = FCMService.getInstance();
    await fcmService.initialize();

    // Initialize Notifee
    const notifeeService = NotifeeService.getInstance();
    await notifeeService.initialize();

    // Initialize Event Engine
    const eventEngine = EventEngine.getInstance();
    eventEngine.initialize(accountType);

    console.log('[Notifications] ✓ System initialized successfully');
  } catch (error) {
    console.error('[Notifications] Initialization error:', error);
  }
}

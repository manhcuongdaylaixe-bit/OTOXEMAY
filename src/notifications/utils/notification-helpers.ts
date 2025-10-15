/**
 * Notification Helpers
 * Helper functions for creating notifications
 */

import {NotificationPayload, EventSpec} from '../models/notification.types';
import {ANDROID_CHANNELS, IOS_CATEGORIES} from '../config/notifications.config';

/**
 * Map event trigger to Android channel ID
 */
export function getAndroidChannelForEvent(eventName: string): string {
  if (eventName.includes('Reminder') || eventName.includes('Daily')) {
    return 'reminders';
  }
  if (eventName.includes('Inactive')) {
    return 're-engagement';
  }
  if (eventName.includes('Milestone') || eventName.includes('Streak')) {
    return 'milestones';
  }
  if (eventName.includes('BOOKING') || eventName.includes('lịch')) {
    return 'booking';
  }
  return 'default';
}

/**
 * Map event trigger to iOS category ID
 */
export function getIOSCategoryForEvent(eventName: string): string | undefined {
  if (eventName.includes('Reminder') || eventName.includes('Daily') || eventName.includes('Inactive')) {
    return 'REMINDER';
  }
  if (eventName.includes('BOOKING') || eventName.includes('lịch')) {
    return 'BOOKING';
  }
  if (eventName.includes('Milestone') || eventName.includes('Streak')) {
    return 'MILESTONE';
  }
  return undefined;
}

/**
 * Create NotificationPayload from EventSpec
 */
export function createNotificationPayload(
  event: EventSpec,
  accountType: string,
  additionalData?: Record<string, any>,
): NotificationPayload {
  return {
    id: `${event.eventName}_${Date.now()}`,
    eventName: event.eventName,
    title: event.title,
    body: event.body,
    data: {
      navigateTo: event.navigateTo,
      params: {
        accountType,
        ...additionalData,
      },
      timestamp: Date.now(),
      priority: 3, // Default priority
    },
  };
}

/**
 * Get Android channel ID for event
 */
export function getChannelIdForEvent(event: EventSpec): string {
  return getAndroidChannelForEvent(event.eventName);
}

/**
 * Get iOS category ID for event
 */
export function getCategoryIdForEvent(event: EventSpec): string | undefined {
  return getIOSCategoryForEvent(event.eventName);
}

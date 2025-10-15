/**
 * Notification Scheduler Service
 * Quản lý việc lên lịch notifications với frequency rules, quiet hours, priority
 */

import {addHours, addDays, setHours, setMinutes, setSeconds, isAfter, isBefore, format} from 'date-fns';
import {NotificationPayload, FrequencyRules, PriorityRule} from '../models/notification.types';
import {NOTIFICATION_CONFIG} from '../config/notifications.config';
import NotificationStorage from '../services/storage';
import notifeeService from './notifee';

export class SchedulerService {
  private static instance: SchedulerService;
  private frequencyRules: FrequencyRules;
  private priorityMatrix: PriorityRule[];

  private constructor() {
    this.frequencyRules = NOTIFICATION_CONFIG.frequencyRules;
    this.priorityMatrix = NOTIFICATION_CONFIG.priorityMatrix;
  }

  public static getInstance(): SchedulerService {
    if (!SchedulerService.instance) {
      SchedulerService.instance = new SchedulerService();
    }
    return SchedulerService.instance;
  }

  /**
   * Schedule notification với frequency rules và priority check
   */
  async scheduleNotification(
    payload: NotificationPayload,
    scheduledTime: Date,
    priority: number,
  ): Promise<boolean> {
    try {
      console.log('[Scheduler] Scheduling notification:', payload.eventName, 'at', scheduledTime);

      // Check frequency limits
      if (!this.canSendNotification()) {
        console.log('[Scheduler] ⚠️ Frequency limit reached, queueing...');
        return this.queueNotification(payload, scheduledTime, priority);
      }

      // Check quiet hours
      const adjustedTime = this.adjustForQuietHours(scheduledTime, priority);
      console.log('[Scheduler] Adjusted time:', adjustedTime);

      // Check minimum interval
      const lastTime = NotificationStorage.getLastNotificationTime();
      if (lastTime) {
        const hoursSinceLast = (adjustedTime.getTime() - lastTime) / (1000 * 60 * 60);
        if (hoursSinceLast < this.frequencyRules.minIntervalHours) {
          const delayedTime = addHours(new Date(lastTime), this.frequencyRules.minIntervalHours);
          console.log('[Scheduler] Min interval not met, delaying to:', delayedTime);
          return this.scheduleNotification(payload, delayedTime, priority);
        }
      }

      // Schedule with Notifee
      const notificationId = await notifeeService.scheduleNotification(payload, adjustedTime);

      // Save to storage
      NotificationStorage.addScheduled({
        id: notificationId,
        eventName: payload.eventName,
        scheduledTime: adjustedTime.getTime(),
        payload,
        priority,
      });

      console.log('[Scheduler] ✓ Notification scheduled:', notificationId);
      return true;
    } catch (error) {
      console.error('[Scheduler] Schedule error:', error);
      return false;
    }
  }

  /**
   * Display notification immediately (với frequency check)
   */
  async displayNotification(payload: NotificationPayload, priority: number): Promise<boolean> {
    try {
      console.log('[Scheduler] Displaying notification:', payload.eventName);

      // Priority 1 bypasses all checks
      if (priority === 1) {
        await notifeeService.displayNotification(payload);
        this.recordNotificationSent(payload);
        return true;
      }

      // Check frequency limits
      if (!this.canSendNotification()) {
        console.log('[Scheduler] ⚠️ Frequency limit reached');
        
        // Queue based on priority
        const conflictAction = this.getConflictAction(priority);
        return this.handleConflict(payload, priority, conflictAction);
      }

      // Check quiet hours
      if (this.isQuietHours(new Date()) && priority > 2) {
        console.log('[Scheduler] ⚠️ Quiet hours, delaying...');
        const nextAvailableTime = this.getNextAvailableTime();
        return this.scheduleNotification(payload, nextAvailableTime, priority);
      }

      // Check minimum interval
      const lastTime = NotificationStorage.getLastNotificationTime();
      if (lastTime) {
        const hoursSinceLast = (Date.now() - lastTime) / (1000 * 60 * 60);
        if (hoursSinceLast < this.frequencyRules.minIntervalHours) {
          console.log('[Scheduler] ⚠️ Min interval not met, delaying...');
          const delayedTime = addHours(new Date(lastTime), this.frequencyRules.minIntervalHours);
          return this.scheduleNotification(payload, delayedTime, priority);
        }
      }

      // Display notification
      await notifeeService.displayNotification(payload);
      this.recordNotificationSent(payload);

      console.log('[Scheduler] ✓ Notification displayed');
      return true;
    } catch (error) {
      console.error('[Scheduler] Display error:', error);
      return false;
    }
  }

  /**
   * Check if we can send notification (frequency limits)
   */
  private canSendNotification(): boolean {
    const countToday = NotificationStorage.getCountToday();
    const countWeek = NotificationStorage.getCountWeek();

    return (
      countToday < this.frequencyRules.maxPerDay &&
      countWeek < this.frequencyRules.maxPerWeek
    );
  }

  /**
   * Check if current time is in quiet hours
   */
  private isQuietHours(date: Date): boolean {
    const hour = date.getHours();
    const [startHour] = this.frequencyRules.quietHours.start.split(':').map(Number);
    const [endHour] = this.frequencyRules.quietHours.end.split(':').map(Number);

    // Handle overnight quiet hours (e.g., 22:00 - 07:00)
    if (startHour > endHour) {
      return hour >= startHour || hour < endHour;
    }

    return hour >= startHour && hour < endHour;
  }

  /**
   * Adjust scheduled time to avoid quiet hours
   */
  private adjustForQuietHours(scheduledTime: Date, priority: number): Date {
    // Priority 1 & 2 can send during quiet hours
    if (priority <= 2) {
      return scheduledTime;
    }

    if (!this.isQuietHours(scheduledTime)) {
      return scheduledTime;
    }

    // Delay to next morning 07:15
    const [endHour, endMinute] = this.frequencyRules.quietHours.end.split(':').map(Number);
    let adjustedTime = setHours(scheduledTime, endHour);
    adjustedTime = setMinutes(adjustedTime, endMinute + 15); // 07:15
    adjustedTime = setSeconds(adjustedTime, 0);

    // If we've passed that time today, move to tomorrow
    if (isBefore(adjustedTime, new Date())) {
      adjustedTime = addDays(adjustedTime, 1);
    }

    return adjustedTime;
  }

  /**
   * Get next available time to send notification
   */
  private getNextAvailableTime(): Date {
    const now = new Date();
    
    if (this.isQuietHours(now)) {
      // Return end of quiet hours + 15 min
      const [endHour, endMinute] = this.frequencyRules.quietHours.end.split(':').map(Number);
      let nextTime = setHours(now, endHour);
      nextTime = setMinutes(nextTime, endMinute + 15);
      nextTime = setSeconds(nextTime, 0);

      if (isBefore(nextTime, now)) {
        nextTime = addDays(nextTime, 1);
      }

      return nextTime;
    }

    // Add minimum interval to last notification time
    const lastTime = NotificationStorage.getLastNotificationTime();
    if (lastTime) {
      return addHours(new Date(lastTime), this.frequencyRules.minIntervalHours);
    }

    return now;
  }

  /**
   * Get conflict action based on priority
   */
  private getConflictAction(priority: number): string {
    const rule = this.priorityMatrix.find(r => r.priority === priority);
    return rule?.conflictAction || 'queue';
  }

  /**
   * Handle notification conflict
   */
  private async handleConflict(
    payload: NotificationPayload,
    priority: number,
    conflictAction: string,
  ): Promise<boolean> {
    console.log('[Scheduler] Handling conflict with action:', conflictAction);

    switch (conflictAction) {
      case 'send_immediately':
        // Force send (only for priority 1-2)
        await notifeeService.displayNotification(payload);
        this.recordNotificationSent(payload);
        return true;

      case 'delay_4_6h':
        // Random delay between 4-6 hours
        const delayHours = 4 + Math.random() * 2;
        const delayedTime = addHours(new Date(), delayHours);
        return this.scheduleNotification(payload, delayedTime, priority);

      case 'delay_next_day':
        // Delay to next day 10:00
        let nextDay = addDays(new Date(), 1);
        nextDay = setHours(nextDay, 10);
        nextDay = setMinutes(nextDay, 0);
        nextDay = setSeconds(nextDay, 0);
        return this.scheduleNotification(payload, nextDay, priority);

      case 'queue':
      default:
        // Queue for next available slot
        const nextAvailable = this.getNextAvailableTime();
        return this.scheduleNotification(payload, nextAvailable, priority);
    }
  }

  /**
   * Queue notification for later
   */
  private async queueNotification(
    payload: NotificationPayload,
    scheduledTime: Date,
    priority: number,
  ): Promise<boolean> {
    console.log('[Scheduler] Queueing notification:', payload.eventName);
    
    // Find next available slot
    const nextSlot = this.getNextAvailableTime();
    
    // Schedule for next slot
    return this.scheduleNotification(payload, nextSlot, priority);
  }

  /**
   * Record notification sent (update counters, history)
   */
  private recordNotificationSent(payload: NotificationPayload): void {
    const now = Date.now();

    // Update counters
    NotificationStorage.setLastNotificationTime(now);
    NotificationStorage.incrementCountToday();
    NotificationStorage.incrementCountWeek();

    // Add to history
    NotificationStorage.addToHistory({
      id: payload.id,
      eventName: payload.eventName,
      timestamp: now,
      delivered: true,
    });

    console.log('[Scheduler] Recorded notification sent');
  }

  /**
   * Schedule daily reminder (recurring)
   */
  async scheduleDailyReminder(hour: number, minute: number, payload: NotificationPayload): Promise<void> {
    try {
      console.log('[Scheduler] Setting up daily reminder at', `${hour}:${minute}`);

      // Calculate next occurrence
      let nextTime = new Date();
      nextTime = setHours(nextTime, hour);
      nextTime = setMinutes(nextTime, minute);
      nextTime = setSeconds(nextTime, 0);

      // If time has passed today, schedule for tomorrow
      if (isBefore(nextTime, new Date())) {
        nextTime = addDays(nextTime, 1);
      }

      // Check quiet hours and adjust if needed
      const priority = 2; // Daily reminders are priority 2
      const adjustedTime = this.adjustForQuietHours(nextTime, priority);

      // Schedule
      await this.scheduleNotification(payload, adjustedTime, priority);

      console.log('[Scheduler] ✓ Daily reminder scheduled for:', adjustedTime);
    } catch (error) {
      console.error('[Scheduler] Schedule daily reminder error:', error);
    }
  }

  /**
   * Cancel notification
   */
  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await notifeeService.cancelNotification(notificationId);
      NotificationStorage.removeScheduled(notificationId);
      console.log('[Scheduler] ✓ Notification cancelled:', notificationId);
    } catch (error) {
      console.error('[Scheduler] Cancel notification error:', error);
    }
  }

  /**
   * Cancel all scheduled notifications
   */
  async cancelAllScheduled(): Promise<void> {
    try {
      await notifeeService.cancelAllNotifications();
      NotificationStorage.clearScheduled();
      console.log('[Scheduler] ✓ All notifications cancelled');
    } catch (error) {
      console.error('[Scheduler] Cancel all error:', error);
    }
  }

  /**
   * Get scheduled notifications
   */
  getScheduledNotifications() {
    return NotificationStorage.getScheduled();
  }
}

export default SchedulerService.getInstance();

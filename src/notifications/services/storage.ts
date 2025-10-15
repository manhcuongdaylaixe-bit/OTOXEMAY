/**
 * Notification Storage Helper
 * Quản lý lịch sử và trạng thái notifications với MMKV
 */

import {storage} from '../../storage';
import {NotificationHistoryItem, ScheduledNotification} from '../models/notification.types';

// Storage keys
const KEYS = {
  HISTORY: 'notification_history',
  SCHEDULED: 'scheduled_notifications',
  LAST_NOTIFICATION_TIME: 'last_notification_time',
  COUNT_TODAY: 'notification_count_today',
  COUNT_WEEK: 'notification_count_week',
  LAST_RESET_DATE: 'last_reset_date',
  LAST_WEEK_RESET: 'last_week_reset',
  USER_LAST_OPEN: 'user_last_open_time',
  USER_STREAK_DAYS: 'user_streak_days',
  USER_LAST_PRACTICE: 'user_last_practice_date',
};

export class NotificationStorage {
  /**
   * Get notification history
   */
  static getHistory(): NotificationHistoryItem[] {
    try {
      const data = storage.getString(KEYS.HISTORY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('[NotificationStorage] Get history error:', error);
      return [];
    }
  }

  /**
   * Add notification to history
   */
  static addToHistory(item: NotificationHistoryItem): void {
    try {
      const history = this.getHistory();
      history.push(item);

      // Keep only last 100 items
      const trimmed = history.slice(-100);
      storage.set(KEYS.HISTORY, JSON.stringify(trimmed));
    } catch (error) {
      console.error('[NotificationStorage] Add to history error:', error);
    }
  }

  /**
   * Get scheduled notifications
   */
  static getScheduled(): ScheduledNotification[] {
    try {
      const data = storage.getString(KEYS.SCHEDULED);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('[NotificationStorage] Get scheduled error:', error);
      return [];
    }
  }

  /**
   * Add scheduled notification
   */
  static addScheduled(notification: ScheduledNotification): void {
    try {
      const scheduled = this.getScheduled();
      scheduled.push(notification);
      storage.set(KEYS.SCHEDULED, JSON.stringify(scheduled));
    } catch (error) {
      console.error('[NotificationStorage] Add scheduled error:', error);
    }
  }

  /**
   * Remove scheduled notification
   */
  static removeScheduled(notificationId: string): void {
    try {
      const scheduled = this.getScheduled();
      const filtered = scheduled.filter(n => n.id !== notificationId);
      storage.set(KEYS.SCHEDULED, JSON.stringify(filtered));
    } catch (error) {
      console.error('[NotificationStorage] Remove scheduled error:', error);
    }
  }

  /**
   * Clear all scheduled notifications
   */
  static clearScheduled(): void {
    storage.delete(KEYS.SCHEDULED);
  }

  /**
   * Get last notification time
   */
  static getLastNotificationTime(): number | null {
    const value = storage.getNumber(KEYS.LAST_NOTIFICATION_TIME);
    return value || null;
  }

  /**
   * Set last notification time
   */
  static setLastNotificationTime(timestamp: number): void {
    storage.set(KEYS.LAST_NOTIFICATION_TIME, timestamp);
  }

  /**
   * Get notification count today (with auto-reset)
   */
  static getCountToday(): number {
    this.resetCountsIfNeeded();
    return storage.getNumber(KEYS.COUNT_TODAY) || 0;
  }

  /**
   * Increment daily count
   */
  static incrementCountToday(): void {
    this.resetCountsIfNeeded();
    const current = this.getCountToday();
    storage.set(KEYS.COUNT_TODAY, current + 1);
  }

  /**
   * Get notification count this week (with auto-reset)
   */
  static getCountWeek(): number {
    this.resetCountsIfNeeded();
    return storage.getNumber(KEYS.COUNT_WEEK) || 0;
  }

  /**
   * Increment weekly count
   */
  static incrementCountWeek(): void {
    this.resetCountsIfNeeded();
    const current = this.getCountWeek();
    storage.set(KEYS.COUNT_WEEK, current + 1);
  }

  /**
   * Reset counts if date changed
   */
  private static resetCountsIfNeeded(): void {
    const now = new Date();
    const today = now.toISOString().split('T')[0]; // YYYY-MM-DD

    // Daily reset
    const lastResetDate = storage.getString(KEYS.LAST_RESET_DATE);
    if (lastResetDate !== today) {
      storage.set(KEYS.COUNT_TODAY, 0);
      storage.set(KEYS.LAST_RESET_DATE, today);
    }

    // Weekly reset (every Monday)
    const lastWeekReset = storage.getString(KEYS.LAST_WEEK_RESET);
    const currentWeek = this.getWeekIdentifier(now);
    if (lastWeekReset !== currentWeek) {
      storage.set(KEYS.COUNT_WEEK, 0);
      storage.set(KEYS.LAST_WEEK_RESET, currentWeek);
    }
  }

  /**
   * Get week identifier (year-week)
   */
  private static getWeekIdentifier(date: Date): string {
    const year = date.getFullYear();
    const weekNumber = this.getWeekNumber(date);
    return `${year}-W${weekNumber}`;
  }

  /**
   * Get ISO week number
   */
  private static getWeekNumber(date: Date): number {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  }

  /**
   * Get user last open time
   */
  static getUserLastOpenTime(): number {
    return storage.getNumber(KEYS.USER_LAST_OPEN) || 0;
  }

  /**
   * Set user last open time
   */
  static setUserLastOpenTime(timestamp: number): void {
    storage.set(KEYS.USER_LAST_OPEN, timestamp);
  }

  /**
   * Get user streak days
   */
  static getUserStreakDays(): number {
    return storage.getNumber(KEYS.USER_STREAK_DAYS) || 0;
  }

  /**
   * Set user streak days
   */
  static setUserStreakDays(days: number): void {
    storage.set(KEYS.USER_STREAK_DAYS, days);
  }

  /**
   * Increment user streak days
   */
  static incrementUserStreakDays(): void {
    const current = this.getUserStreakDays();
    storage.set(KEYS.USER_STREAK_DAYS, current + 1);
  }

  /**
   * Reset user streak days
   */
  static resetUserStreakDays(): void {
    storage.set(KEYS.USER_STREAK_DAYS, 0);
  }

  /**
   * Get user last practice date
   */
  static getUserLastPracticeDate(): string | null {
    return storage.getString(KEYS.USER_LAST_PRACTICE) || null;
  }

  /**
   * Set user last practice date
   */
  static setUserLastPracticeDate(date: string): void {
    storage.set(KEYS.USER_LAST_PRACTICE, date);
  }

  /**
   * Get days since last open
   */
  static getDaysSinceLastOpen(): number {
    const lastOpen = this.getUserLastOpenTime();
    if (!lastOpen) return 0;

    const now = Date.now();
    const diff = now - lastOpen;
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  }

  /**
   * Check if user opened app today
   */
  static didOpenToday(): boolean {
    const lastOpen = this.getUserLastOpenTime();
    if (!lastOpen) return false;

    const lastOpenDate = new Date(lastOpen).toISOString().split('T')[0];
    const today = new Date().toISOString().split('T')[0];
    return lastOpenDate === today;
  }

  /**
   * Clear all notification data
   */
  static clearAll(): void {
    storage.delete(KEYS.HISTORY);
    storage.delete(KEYS.SCHEDULED);
    storage.delete(KEYS.LAST_NOTIFICATION_TIME);
    storage.delete(KEYS.COUNT_TODAY);
    storage.delete(KEYS.COUNT_WEEK);
    storage.delete(KEYS.LAST_RESET_DATE);
    storage.delete(KEYS.LAST_WEEK_RESET);
    console.log('[NotificationStorage] All data cleared');
  }
}

export default NotificationStorage;

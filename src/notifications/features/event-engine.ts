/**
 * Event Engine
 * Theo dõi hành vi user và tự động trigger notifications
 */

import {AppState, AppStateStatus} from 'react-native';
import {NOTIFICATION_CONFIG, EVENTS, ANDROID_CHANNELS} from '../config/notifications.config';
import NotificationStorage from '../services/storage';
import SchedulerService from '../services/scheduler';
import {AccountType, EventSpec} from '../models/notification.types';
import {
  createNotificationPayload,
  getChannelIdForEvent,
  getCategoryIdForEvent,
} from '../utils/notification-helpers';

export class EventEngine {
  private static instance: EventEngine;
  private appStateSubscription: any = null;
  private dailyReminderScheduled = false;
  private currentAccountType: AccountType = 'STUDENT';

  private constructor() {}

  public static getInstance(): EventEngine {
    if (!EventEngine.instance) {
      EventEngine.instance = new EventEngine();
    }
    return EventEngine.instance;
  }

  /**
   * Initialize event engine
   */
  initialize(accountType: AccountType = 'STUDENT'): void {
    console.log('[EventEngine] Initializing for account type:', accountType);
    this.currentAccountType = accountType;

    // Setup app state listener
    this.setupAppStateListener();

    // Schedule daily reminder
    this.scheduleDailyReminder();

    // Check for inactive users
    this.checkInactiveUser();

    // Check for streak milestones
    this.checkStreakMilestones();

    console.log('[EventEngine] ✓ Initialized');
  }

  /**
   * Setup app state listener to track user activity
   */
  private setupAppStateListener(): void {
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
    }

    this.appStateSubscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      console.log('[EventEngine] App state changed:', nextAppState);

      if (nextAppState === 'active') {
        this.onAppOpened();
      } else if (nextAppState === 'background') {
        this.onAppBackgrounded();
      }
    });
  }

  /**
   * Handle app opened event
   */
  private onAppOpened(): void {
    const now = Date.now();
    const lastOpen = NotificationStorage.getUserLastOpenTime();

    console.log('[EventEngine] App opened');

    // Update last open time
    NotificationStorage.setUserLastOpenTime(now);

    // Check streak
    if (lastOpen) {
      const daysSinceLastOpen = NotificationStorage.getDaysSinceLastOpen();
      
      if (daysSinceLastOpen === 0) {
        // Opened earlier today, no change to streak
        console.log('[EventEngine] Already opened today');
      } else if (daysSinceLastOpen === 1) {
        // Consecutive day, increment streak
        NotificationStorage.incrementUserStreakDays();
        const newStreak = NotificationStorage.getUserStreakDays();
        console.log('[EventEngine] Streak continued:', newStreak, 'days');

        // Check for milestone
        this.checkStreakMilestones();
      } else {
        // Streak broken, reset
        console.log('[EventEngine] Streak broken');
        NotificationStorage.resetUserStreakDays();
      }
    } else {
      // First time opening
      NotificationStorage.setUserStreakDays(1);
      console.log('[EventEngine] First app open, streak started');
    }

    // Update last practice date
    const today = new Date().toISOString().split('T')[0];
    NotificationStorage.setUserLastPracticeDate(today);

    // Cancel inactive user reminders (user is back!)
    this.cancelInactiveReminders();
  }

  /**
   * Handle app backgrounded event
   */
  private onAppBackgrounded(): void {
    console.log('[EventEngine] App backgrounded');
    
    // Schedule inactive user checks
    this.scheduleInactiveChecks();
  }

  /**
   * Schedule daily reminder (20:00)
   */
  async scheduleDailyReminder(): Promise<void> {
    if (this.dailyReminderScheduled) {
      return;
    }

    try {
      const event = this.findEventByName(EVENTS.DAILY_STUDY_REMINDER);
      if (!event || !this.isEventEnabledForCurrentUser(event)) {
        console.log('[EventEngine] Daily reminder not available');
        return;
      }

      const payload = createNotificationPayload(event, this.currentAccountType);
      
      // Schedule for 20:00 daily
      await SchedulerService.scheduleDailyReminder(20, 0, payload);

      this.dailyReminderScheduled = true;
      console.log('[EventEngine] ✓ Daily reminder scheduled');
    } catch (error) {
      console.error('[EventEngine] Schedule daily reminder error:', error);
    }
  }

  /**
   * Check if user has been inactive
   */
  private checkInactiveUser(): void {
    const daysSinceLastOpen = NotificationStorage.getDaysSinceLastOpen();
    console.log('[EventEngine] Days since last open:', daysSinceLastOpen);

    if (daysSinceLastOpen >= 7) {
      // 7+ days inactive
      this.triggerInactiveNotification(EVENTS.APP_INACTIVE_7_DAYS);
    } else if (daysSinceLastOpen >= 5) {
      // 5+ days inactive
      this.triggerInactiveNotification(EVENTS.APP_INACTIVE_5_DAYS);
    }
  }

  /**
   * Trigger inactive user notification
   */
  private async triggerInactiveNotification(eventName: string): Promise<void> {
    try {
      const event = this.findEventByName(eventName);
      if (!event || !this.isEventEnabledForCurrentUser(event)) {
        console.log('[EventEngine] Inactive event not available:', eventName);
        return;
      }

      // Check if already sent recently
      const history = NotificationStorage.getHistory();
      const recentSent = history.find(
        h => h.eventName === event.eventName && (Date.now() - h.timestamp) < 24 * 60 * 60 * 1000,
      );
      if (recentSent) {
        console.log('[EventEngine] Inactive notification already sent recently');
        return;
      }

      const payload = createNotificationPayload(event, this.currentAccountType, {
        daysSinceLastOpen: NotificationStorage.getDaysSinceLastOpen(),
      });

      // Display immediately with priority 3
      await SchedulerService.displayNotification(payload, 3);

      console.log('[EventEngine] ✓ Inactive notification sent:', eventName);
    } catch (error) {
      console.error('[EventEngine] Trigger inactive notification error:', error);
    }
  }

  /**
   * Schedule inactive checks for future
   */
  private async scheduleInactiveChecks(): Promise<void> {
    try {
      // Schedule check for 5 days from now
      const fiveDaysEvent = this.findEventByName(EVENTS.APP_INACTIVE_5_DAYS);
      if (fiveDaysEvent && this.isEventEnabledForCurrentUser(fiveDaysEvent)) {
        const fiveDaysFromNow = new Date();
        fiveDaysFromNow.setDate(fiveDaysFromNow.getDate() + 5);
        fiveDaysFromNow.setHours(10, 0, 0, 0); // 10:00 AM

        const payload5 = createNotificationPayload(fiveDaysEvent, this.currentAccountType);
        await SchedulerService.scheduleNotification(payload5, fiveDaysFromNow, 3);
        console.log('[EventEngine] ✓ 5-day inactive check scheduled');
      }

      // Schedule check for 7 days from now
      const sevenDaysEvent = this.findEventByName(EVENTS.APP_INACTIVE_7_DAYS);
      if (sevenDaysEvent && this.isEventEnabledForCurrentUser(sevenDaysEvent)) {
        const sevenDaysFromNow = new Date();
        sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
        sevenDaysFromNow.setHours(10, 0, 0, 0); // 10:00 AM

        const payload7 = createNotificationPayload(sevenDaysEvent, this.currentAccountType);
        await SchedulerService.scheduleNotification(payload7, sevenDaysFromNow, 3);
        console.log('[EventEngine] ✓ 7-day inactive check scheduled');
      }
    } catch (error) {
      console.error('[EventEngine] Schedule inactive checks error:', error);
    }
  }

  /**
   * Cancel inactive reminders
   */
  private async cancelInactiveReminders(): Promise<void> {
    try {
      const scheduled = NotificationStorage.getScheduled();
      const inactiveNotifications = scheduled.filter(
        n => n.eventName.includes('Inactive'),
      );

      for (const notification of inactiveNotifications) {
        await SchedulerService.cancelNotification(notification.id);
      }

      console.log('[EventEngine] ✓ Cancelled', inactiveNotifications.length, 'inactive reminders');
    } catch (error) {
      console.error('[EventEngine] Cancel inactive reminders error:', error);
    }
  }

  /**
   * Check for streak milestones
   */
  private async checkStreakMilestones(): Promise<void> {
    const streak = NotificationStorage.getUserStreakDays();
    console.log('[EventEngine] Current streak:', streak, 'days');

    if (streak === 3) {
      await this.triggerStreakMilestone(EVENTS.MILESTONE_3_DAY_STREAK);
    } else if (streak === 7) {
      await this.triggerStreakMilestone(EVENTS.MILESTONE_7_DAY_STREAK);
    }
  }

  /**
   * Trigger streak milestone notification
   */
  private async triggerStreakMilestone(eventName: string): Promise<void> {
    try {
      const event = this.findEventByName(eventName);
      if (!event || !this.isEventEnabledForCurrentUser(event)) {
        console.log('[EventEngine] Milestone event not available:', eventName);
        return;
      }

      // Check if already sent for this milestone
      const history = NotificationStorage.getHistory();
      const alreadySent = history.find(h => h.eventName === event.eventName);
      if (alreadySent) {
        console.log('[EventEngine] Milestone notification already sent:', eventName);
        return;
      }

      const payload = createNotificationPayload(event, this.currentAccountType, {
        currentStreak: NotificationStorage.getUserStreakDays(),
      });

      // Display immediately with priority 4
      await SchedulerService.displayNotification(payload, 4);

      console.log('[EventEngine] ✓ Milestone notification sent:', eventName);
    } catch (error) {
      console.error('[EventEngine] Trigger milestone error:', error);
    }
  }

  /**
   * Trigger app installed notification
   */
  async triggerAppInstalledNotification(): Promise<void> {
    try {
      const event = this.findEventByName(EVENTS.APP_INSTALLED);
      if (!event || !this.isEventEnabledForCurrentUser(event)) {
        console.log('[EventEngine] App installed event not available');
        return;
      }

      const payload = createNotificationPayload(event, this.currentAccountType);

      // Schedule for 1 hour after install
      const oneHourLater = new Date();
      oneHourLater.setHours(oneHourLater.getHours() + 1);

      await SchedulerService.scheduleNotification(payload, oneHourLater, 2);

      console.log('[EventEngine] ✓ App installed notification scheduled');
    } catch (error) {
      console.error('[EventEngine] Trigger app installed error:', error);
    }
  }

  /**
   * Trigger schedule published notification (for STUDENT)
   */
  async triggerSchedulePublishedNotification(scheduleData: any): Promise<void> {
    try {
      const event = this.findEventByName(EVENTS.SCHEDULE_PUBLISHED);
      if (!event || !this.isEventEnabledForCurrentUser(event)) {
        console.log('[EventEngine] Schedule published event not available');
        return;
      }

      const payload = createNotificationPayload(event, this.currentAccountType, {
        scheduleId: scheduleData?.id,
        week: scheduleData?.week,
        teacherName: scheduleData?.teacherName,
      });

      // Display immediately with priority 2
      await SchedulerService.displayNotification(payload, 2);

      console.log('[EventEngine] ✓ Schedule published notification sent');
    } catch (error) {
      console.error('[EventEngine] Trigger schedule published error:', error);
    }
  }

  /**
   * Trigger booking reminder notification
   */
  async triggerBookingReminderNotification(bookingData: any): Promise<void> {
    try {
      const event = this.findEventByName(EVENTS.BOOKING_REMINDER);
      if (!event || !this.isEventEnabledForCurrentUser(event)) {
        console.log('[EventEngine] Booking reminder not available');
        return;
      }

      const payload = createNotificationPayload(event, this.currentAccountType, {
        bookingId: bookingData?.id,
        bookingTime: bookingData?.time,
        teacherName: bookingData?.teacherName,
      });

      // Schedule for 1 day before booking
      const bookingTime = new Date(bookingData?.time);
      const reminderTime = new Date(bookingTime);
      reminderTime.setDate(reminderTime.getDate() - 1);
      reminderTime.setHours(9, 0, 0, 0); // 9:00 AM

      await SchedulerService.scheduleNotification(payload, reminderTime, 1);

      console.log('[EventEngine] ✓ Booking reminder scheduled');
    } catch (error) {
      console.error('[EventEngine] Trigger booking reminder error:', error);
    }
  }

  /**
   * Find event by name
   */
  private findEventByName(eventName: string): EventSpec | undefined {
    return NOTIFICATION_CONFIG.events.find(e => e.eventName === eventName);
  }

  /**
   * Check if event is enabled for current user
   */
  private isEventEnabledForCurrentUser(event: EventSpec): boolean {
    return event.status === 'active' && event.typeAccount.includes(this.currentAccountType);
  }

  /**
   * Set account type
   */
  setAccountType(accountType: AccountType): void {
    console.log('[EventEngine] Account type changed to:', accountType);
    this.currentAccountType = accountType;
  }

  /**
   * Cleanup
   */
  cleanup(): void {
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }
    console.log('[EventEngine] Cleaned up');
  }
}

export default EventEngine.getInstance();

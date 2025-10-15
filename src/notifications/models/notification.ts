/**
 * TypeScript types & interfaces cho Notification System
 * Định nghĩa đầy đủ các kiểu dữ liệu cho FCM, Notifee, Event Engine
 */

// ============================================================
// USER & ACCOUNT
// ============================================================
export type AccountType = 'GUEST' | 'STUDENT' | 'ADMIN';

// ============================================================
// EVENT SPECIFICATIONS
// ============================================================
export interface EventSpec {
  typeAccount: AccountType[];
  eventName: string;
  eventProperties: string[];
  trigger: TriggerType;
  notificationType: NotificationType;
  title: string;
  body: string;
  behaviorGoal: string;
  navigateTo: NavigationTarget;
  status: 'active' | 'inactive' | 'testing';
}

export type TriggerType =
  | 'first_open'
  | 'daily_20_00'
  | 'inactive_gt_5_days'
  | 'inactive_gt_7_days'
  | 'milestone_3_day_streak'
  | 'milestone_7_day_streak'
  | 'teacher_published_schedule'
  | 'booking_reminder_day_before'
  | 'manual_trigger';

export type NotificationType = 'Push' | 'Local' | 'Hybrid';

export type NavigationTarget =
  | 'Home'
  | 'PracticeSelect'
  | 'ExamScreen'
  | 'HardQuestions'
  | 'Booking'
  | 'CourseDetail'
  | 'Settings';

// ============================================================
// FREQUENCY & SCHEDULING
// ============================================================
export interface FrequencyRules {
  maxPerDay: number;
  maxPerWeek: number;
  minIntervalHours: number;
  quietHours: {
    start: string; // "22:00"
    end: string; // "07:00"
  };
}

export interface PriorityRule {
  priority: number;
  eventType: string;
  conflictAction: ConflictAction;
}

export type ConflictAction =
  | 'send_immediately'
  | 'delay_4_6h'
  | 'delay_next_day'
  | 'queue'
  | 'drop';

// ============================================================
// NOTIFICATION PAYLOAD
// ============================================================
export interface NotificationPayload {
  id: string;
  eventName: string;
  title: string;
  body: string;
  data?: Record<string, string>;
  navigateTo: NavigationTarget;
  deepLinkParams?: DeepLinkParams;
  priority: number;
  timestamp: number;
  channelId?: string; // Android
  categoryId?: string; // iOS
  imageUrl?: string;
  actions?: NotificationAction[];
}

export interface DeepLinkParams {
  screen: string;
  params?: Record<string, any>;
}

export interface NotificationAction {
  id: string;
  title: string;
  foreground?: boolean;
  destructive?: boolean;
  authenticationRequired?: boolean;
}

// ============================================================
// PLATFORM CONFIGS
// ============================================================
export interface ChannelConfig {
  id: string;
  name: string;
  importance: AndroidImportance;
  description?: string;
  sound?: string;
  vibration?: boolean;
  lights?: boolean;
  lightColor?: string;
  badge?: boolean;
}

export enum AndroidImportance {
  MIN = 1,
  LOW = 2,
  DEFAULT = 3,
  HIGH = 4,
  MAX = 5,
}

export interface CategoryConfig {
  id: string;
  actions: NotificationAction[];
  intentIdentifiers?: string[];
  options?: string[];
}

// ============================================================
// SCHEDULER
// ============================================================
export interface ScheduledNotification {
  id: string;
  payload: NotificationPayload;
  triggerAt: Date;
  repeatInterval?: RepeatInterval;
  status: 'pending' | 'sent' | 'cancelled' | 'failed';
  attemptCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export type RepeatInterval = 'hourly' | 'daily' | 'weekly' | 'monthly' | 'none';

// ============================================================
// FREQUENCY TRACKING
// ============================================================
export interface NotificationHistory {
  id: string;
  eventName: string;
  sentAt: Date;
  userId?: string;
  navigateTo: NavigationTarget;
  opened: boolean;
  openedAt?: Date;
}

// ============================================================
// FCM TOKEN
// ============================================================
export interface FCMTokenData {
  token: string;
  userId?: string;
  platform: 'ios' | 'android';
  deviceId: string;
  appVersion: string;
  createdAt: Date;
  updatedAt: Date;
  topics: string[];
}

// ============================================================
// NOTIFICATION CONFIG JSON SCHEMA
// ============================================================
export interface NotificationConfigJSON {
  frequencyRules: FrequencyRules;
  priorityMatrix: PriorityRule[];
  events: EventSpec[];
}

// ============================================================
// ANALYTICS & METRICS
// ============================================================
export interface NotificationMetrics {
  eventName: string;
  sent: number;
  delivered: number;
  opened: number;
  dismissed: number;
  conversionRate: number;
  avgTimeToOpen: number; // seconds
  lastSentAt?: Date;
}

// ============================================================
// ERROR TYPES
// ============================================================
export class NotificationError extends Error {
  constructor(
    public code: string,
    message: string,
    public originalError?: Error,
  ) {
    super(message);
    this.name = 'NotificationError';
  }
}

export enum NotificationErrorCode {
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  FCM_TOKEN_FAILED = 'FCM_TOKEN_FAILED',
  FREQUENCY_LIMIT_EXCEEDED = 'FREQUENCY_LIMIT_EXCEEDED',
  QUIET_HOURS = 'QUIET_HOURS',
  INVALID_CONFIG = 'INVALID_CONFIG',
  SCHEDULER_FAILED = 'SCHEDULER_FAILED',
  CHANNEL_CREATE_FAILED = 'CHANNEL_CREATE_FAILED',
  NAVIGATION_FAILED = 'NAVIGATION_FAILED',
}

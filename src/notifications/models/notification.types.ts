/**
 * Notification Types & Interfaces
 * Định nghĩa các type cho hệ thống notifications
 */

export type AccountType = 'GUEST' | 'STUDENT' | 'ADMIN';

export type TriggerType =
  | 'first_open'
  | 'daily_20_00'
  | 'inactive_gt_5_days'
  | 'inactive_gt_7_days'
  | 'milestone_3_day_streak'
  | 'milestone_7_day_streak'
  | 'teacher_published_schedule'
  | 'booking_reminder_day_before'
  | 'marketing_cta';

export type NotificationType = 'Push' | 'Local';

export type NavigationTarget =
  | 'Home'
  | 'PracticeSelect'
  | 'Booking'
  | 'StudyScreen'
  | 'HardScreen'
  | 'WrongScreen'
  | 'ExamScreen';

export type ConflictAction =
  | 'send_immediately'
  | 'delay_4_6h'
  | 'delay_next_day'
  | 'queue';

export interface EventSpec {
  typeAccount: readonly AccountType[];
  eventName: string;
  eventProperties: string[];
  trigger: TriggerType;
  notificationType: NotificationType;
  title: string;
  body: string;
  behaviorGoal: string;
  navigateTo: NavigationTarget;
  status: 'active' | 'inactive';
}

export interface TriggerSpec {
  type: TriggerType;
  params?: {
    hour?: number;
    minute?: number;
    daysInactive?: number;
    streakDays?: number;
    [key: string]: any;
  };
}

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

export interface NotificationPayload {
  id: string;
  eventName: string;
  title: string;
  body: string;
  data: {
    navigateTo: NavigationTarget;
    params?: Record<string, any>;
    timestamp: number;
    priority: number;
  };
}

export interface DeepLinkParams {
  screen: NavigationTarget;
  params?: Record<string, any>;
}

export interface ChannelConfig {
  id: string;
  name: string;
  importance: 'default' | 'high' | 'low' | 'min';
  sound?: string;
  vibration?: boolean;
  lights?: boolean;
  badge?: boolean;
}

export interface CategoryConfig {
  id: string;
  actions: Array<{
    id: string;
    title: string;
    foreground?: boolean;
    authenticationRequired?: boolean;
  }>;
}

export interface NotificationConfig {
  frequencyRules: FrequencyRules;
  priorityMatrix: PriorityRule[];
  events: EventSpec[];
}

export interface NotificationHistoryItem {
  id: string;
  eventName: string;
  timestamp: number;
  delivered: boolean;
}

export interface ScheduledNotification {
  id: string;
  eventName: string;
  scheduledTime: number;
  payload: NotificationPayload;
  priority: number;
}

/**
 * Configuration Validator với Zod
 * Kiểm tra tính hợp lệ của notification config
 */

import {z} from 'zod';
import {NotificationConfigJSON} from '../models/notification';

// Schema cho EventSpec
const EventSpecSchema = z.object({
  typeAccount: z.array(z.enum(['GUEST', 'STUDENT', 'ADMIN'])),
  eventName: z.string(),
  eventProperties: z.array(z.string()),
  trigger: z.enum([
    'first_open',
    'daily_20_00',
    'inactive_gt_5_days',
    'inactive_gt_7_days',
    'milestone_3_day_streak',
    'milestone_7_day_streak',
    'teacher_published_schedule',
    'booking_reminder_day_before',
    'manual_trigger',
  ]),
  notificationType: z.enum(['Push', 'Local', 'Hybrid']),
  title: z.string().min(1),
  body: z.string().min(1),
  behaviorGoal: z.string(),
  navigateTo: z.enum([
    'Home',
    'PracticeSelect',
    'ExamScreen',
    'HardQuestions',
    'Booking',
    'CourseDetail',
    'Settings',
  ]),
  status: z.enum(['active', 'inactive', 'testing']),
});

// Schema cho FrequencyRules
const FrequencyRulesSchema = z.object({
  maxPerDay: z.number().min(1),
  maxPerWeek: z.number().min(1),
  minIntervalHours: z.number().min(1),
  quietHours: z.object({
    start: z.string().regex(/^\d{2}:\d{2}$/),
    end: z.string().regex(/^\d{2}:\d{2}$/),
  }),
});

// Schema cho PriorityRule
const PriorityRuleSchema = z.object({
  priority: z.number().min(1),
  eventType: z.string(),
  conflictAction: z.enum([
    'send_immediately',
    'delay_4_6h',
    'delay_next_day',
    'queue',
    'drop',
  ]),
});

// Schema chính cho NotificationConfig
const NotificationConfigSchema = z.object({
  frequencyRules: FrequencyRulesSchema,
  priorityMatrix: z.array(PriorityRuleSchema),
  events: z.array(EventSpecSchema),
});

/**
 * Validate notification configuration
 * @throws Error nếu config không hợp lệ
 */
export function validateNotificationConfig(
  config: unknown,
): NotificationConfigJSON {
  try {
    return NotificationConfigSchema.parse(config);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const formattedErrors = error.errors
        .map(err => `${err.path.join('.')}: ${err.message}`)
        .join('\n');
      throw new Error(
        `Invalid notification configuration:\n${formattedErrors}`,
      );
    }
    throw error;
  }
}

/**
 * Validate và load notification config an toàn
 */
export function loadAndValidateConfig(
  config: NotificationConfigJSON,
): NotificationConfigJSON {
  console.log('[NotificationConfig] Validating configuration...');
  const validated = validateNotificationConfig(config);
  console.log(
    `[NotificationConfig] ✓ Config valid: ${validated.events.length} events loaded`,
  );
  return validated;
}

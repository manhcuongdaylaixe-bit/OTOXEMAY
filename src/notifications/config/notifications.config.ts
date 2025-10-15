/**
 * Notification Configuration
 * Cấu hình đầy đủ cho hệ thống notifications từ INPUT_SPEC_JSON
 */

// Event name constants
export const EVENTS = {
  APP_INSTALLED: 'App Installed',
  DAILY_STUDY_REMINDER: 'Daily Study Reminder',
  APP_INACTIVE_5_DAYS: 'App Inactive 5 Days',
  APP_INACTIVE_7_DAYS: 'App Inactive 7 Days',
  SCHEDULE_PUBLISHED: 'SCHEDULE_PUBLISHED',
  BOOKING_REMINDER: 'BOOKING_REMINDER_DAY_BEFORE',
  MILESTONE_3_DAY_STREAK: 'Milestone 3-day Streak',
  MILESTONE_7_DAY_STREAK: 'Milestone 7-day Streak',
};

export const NOTIFICATION_CONFIG = {
  frequencyRules: {
    maxPerDay: 2,
    maxPerWeek: 10,
    minIntervalHours: 4,
    quietHours: {
      start: '22:00',
      end: '07:00',
    },
  },
  priorityMatrix: [
    {
      priority: 1,
      eventType: 'App Installed',
      conflictAction: 'send_immediately' as const,
    },
    {
      priority: 2,
      eventType: 'Daily Challenge',
      conflictAction: 'send_immediately' as const,
    },
    {
      priority: 3,
      eventType: 'Re-engagement',
      conflictAction: 'delay_4_6h' as const,
    },
    {
      priority: 4,
      eventType: 'Milestone (3-day streak)',
      conflictAction: 'delay_4_6h' as const,
    },
    {
      priority: 5,
      eventType: 'Upsell/Teaser',
      conflictAction: 'delay_next_day' as const,
    },
  ],
  events: [
    {
      typeAccount: ['GUEST', 'STUDENT'] as const,
      eventName: 'App Installed',
      eventProperties: ['OS', 'App Version'],
      trigger: 'first_open' as const,
      notificationType: 'Push' as const,
      title: 'Chào mừng đến với OTOXEMAY!',
      body: 'Bắt đầu học lý thuyết và biển báo để lái xe an toàn. Học ngay!',
      behaviorGoal: 'Welcome user',
      navigateTo: 'Home' as const,
      status: 'active' as const,
    },
    {
      typeAccount: ['GUEST', 'STUDENT'] as const,
      eventName: 'Daily Study Reminder',
      eventProperties: ['TotalDaysActive', 'LastPracticeDate'],
      trigger: 'daily_20_00' as const,
      notificationType: 'Push' as const,
      title: 'Chỉ 10 phút mỗi ngày!',
      body: 'Chỉ với 10–15 phút luyện tập mỗi ngày, tỉ lệ đỗ tăng tới 95%! Học ngay hôm nay để giữ phong độ!',
      behaviorGoal: 'Duy trì thói quen học',
      navigateTo: 'PracticeSelect' as const,
      status: 'active' as const,
    },
    {
      typeAccount: ['GUEST', 'STUDENT'] as const,
      eventName: 'App Inactive 5 Days',
      eventProperties: ['DaysSinceLastOpen'],
      trigger: 'inactive_gt_5_days' as const,
      notificationType: 'Push' as const,
      title: 'Vẫn ôn thi đều nhé!',
      body: 'Quay lại luyện vài câu – giữ đà thi đạt ngay lần đầu!',
      behaviorGoal: 'Gợi nhớ',
      navigateTo: 'PracticeSelect' as const,
      status: 'active' as const,
    },
    {
      typeAccount: ['GUEST', 'STUDENT'] as const,
      eventName: 'App Inactive 7 Days',
      eventProperties: ['DaysSinceLastOpen'],
      trigger: 'inactive_gt_7_days' as const,
      notificationType: 'Push' as const,
      title: 'Đừng để kiến thức phai mờ!',
      body: 'Mở app ngay để ôn lại – chỉ 5 phút thôi!',
      behaviorGoal: 'Re-engagement',
      navigateTo: 'PracticeSelect' as const,
      status: 'active' as const,
    },
    {
      typeAccount: ['STUDENT'] as const,
      eventName: 'SCHEDULE_PUBLISHED',
      eventProperties: [],
      trigger: 'teacher_published_schedule' as const,
      notificationType: 'Push' as const,
      title: 'Thầy {teacherName} đã công bố lịch tuần {week}',
      body: 'Chọn slot sớm để giữ chỗ phù hợp lịch của bạn.',
      behaviorGoal: 'Thúc đẩy đặt lịch',
      navigateTo: 'Booking' as const,
      status: 'active' as const,
    },
    {
      typeAccount: ['STUDENT'] as const,
      eventName: 'BOOKING_REMINDER_DAY_BEFORE',
      eventProperties: [],
      trigger: 'booking_reminder_day_before' as const,
      notificationType: 'Local' as const,
      title: 'Nhắc lịch học ngày mai',
      body: 'Bạn có lịch học với thầy {teacherName} vào {time} ngày mai. Chuẩn bị sẵn sàng nhé!',
      behaviorGoal: 'Nhắc nhở học sinh',
      navigateTo: 'Booking' as const,
      status: 'active' as const,
    },
    {
      typeAccount: ['GUEST', 'STUDENT'] as const,
      eventName: 'Milestone 3-day Streak',
      eventProperties: ['CurrentStreak'],
      trigger: 'milestone_3_day_streak' as const,
      notificationType: 'Push' as const,
      title: '🎉 Bạn đã học 3 ngày liên tiếp!',
      body: 'Thành tích tuyệt vời! Tiếp tục duy trì để đạt mục tiêu thi đạt!',
      behaviorGoal: 'Động viên',
      navigateTo: 'Home' as const,
      status: 'active' as const,
    },
    {
      typeAccount: ['GUEST', 'STUDENT'] as const,
      eventName: 'Milestone 7-day Streak',
      eventProperties: ['CurrentStreak'],
      trigger: 'milestone_7_day_streak' as const,
      notificationType: 'Push' as const,
      title: '🔥 Chuỗi 7 ngày hoàn hảo!',
      body: 'Bạn đã học đều 7 ngày! Giữ vững phong độ để thi đạt ngay lần đầu!',
      behaviorGoal: 'Động viên & duy trì',
      navigateTo: 'Home' as const,
      status: 'active' as const,
    },
  ],
};

// Android Notification Channels
export const ANDROID_CHANNELS = [
  {
    id: 'default',
    name: 'Thông báo chung',
    importance: 'default' as const,
    sound: 'default',
    vibration: true,
    lights: true,
    badge: true,
  },
  {
    id: 'reminders',
    name: 'Nhắc nhở học tập',
    importance: 'high' as const,
    sound: 'default',
    vibration: true,
    lights: true,
    badge: true,
  },
  {
    id: 're-engagement',
    name: 'Gợi nhớ quay lại',
    importance: 'default' as const,
    sound: 'default',
    vibration: true,
    lights: false,
    badge: true,
  },
  {
    id: 'milestones',
    name: 'Thành tích',
    importance: 'high' as const,
    sound: 'default',
    vibration: true,
    lights: true,
    badge: true,
  },
  {
    id: 'booking',
    name: 'Lịch học',
    importance: 'high' as const,
    sound: 'default',
    vibration: true,
    lights: true,
    badge: true,
  },
];

// iOS Categories & Actions
export const IOS_CATEGORIES = [
  {
    id: 'REMINDER',
    actions: [
      {
        id: 'PRACTICE_NOW',
        title: 'Học ngay',
        foreground: true,
      },
      {
        id: 'REMIND_LATER',
        title: 'Nhắc sau',
        foreground: false,
      },
    ],
  },
  {
    id: 'BOOKING',
    actions: [
      {
        id: 'VIEW_BOOKING',
        title: 'Xem lịch',
        foreground: true,
      },
    ],
  },
  {
    id: 'MILESTONE',
    actions: [
      {
        id: 'CONTINUE',
        title: 'Tiếp tục',
        foreground: true,
      },
    ],
  },
];

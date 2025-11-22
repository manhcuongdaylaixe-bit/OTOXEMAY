import notifee, { TriggerType, RepeatFrequency } from '@notifee/react-native';
import localNotificationService from './localNotificationService';
import { storage } from '../storage';
import { NOTIFICATION_KEYS, NOTIFICATION_DEFAULTS } from '@utils/constants';

// Storage keys
const KEYS = {
  FIRST_INSTALL_DATE: 'first_install_date',
  LAST_OPEN_DATE: 'last_open_date',
  LAST_PRACTICE_DATE: 'last_practice_date',
  TOTAL_DAYS_ACTIVE: 'total_days_active',
  CONSECUTIVE_DAYS: 'consecutive_days',
  COMPLETED_TOPICS: 'completed_topics',
  HAS_TAKEN_MOCK_EXAM: 'has_taken_mock_exam',
  DAILY_REMINDER_SCHEDULED: 'daily_reminder_scheduled',
};

class NotificationScheduler {
  constructor() {
    this.channelId = 'default-channel';
  }

  // ==================== HELPER METHODS ====================

  getStorageDate(key) {
    const value = storage.getString(key);
    return value ? new Date(value) : null;
  }

  setStorageDate(key, date = new Date()) {
    storage.set(key, date.toISOString());
  }

  getStorageNumber(key, defaultValue = 0) {
    return storage.getNumber(key) || defaultValue;
  }

  setStorageNumber(key, value) {
    storage.set(key, value);
  }

  getDaysSince(date) {
    if (!date) return 0;
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  }

  async scheduleNotification({ id, title, body, data, triggerDate }) {
    try {
      const trigger = {
        type: TriggerType.TIMESTAMP,
        timestamp: triggerDate.getTime(),
      };

      await notifee.createTriggerNotification(
        {
          id,
          title,
          body,
          data,
          android: {
            channelId: this.channelId,
            smallIcon: 'ic_launcher',
          },
          ios: {
            sound: 'default',
          },
        },
        trigger,
      );

      console.log(`✅ Scheduled: ${id} at ${triggerDate.toLocaleString()}`);
    } catch (error) {
      console.error(`Error scheduling ${id}:`, error);
    }
  }

  async cancelNotification(id) {
    try {
      await notifee.cancelNotification(id);
      console.log(`✅ Cancelled: ${id}`);
    } catch (error) {
      console.error(`Error cancelling ${id}:`, error);
    }
  }

  // ==================== EVENT 1: APP INSTALLED ====================

  async scheduleAppInstalled() {
    const firstInstall = this.getStorageDate(KEYS.FIRST_INSTALL_DATE);
    
    if (!firstInstall) {
      // First time opening app
      this.setStorageDate(KEYS.FIRST_INSTALL_DATE);
      
      await localNotificationService.showNotification({
        title: 'OTOXEMAY say hi!',
        body: 'Chào mừng đến với OTOXEMAY. Bắt đầu học lý thuyết và biển báo để lái xe an toàn nha!',
        data: {
          event: 'app_installed',
          screen: 'StudentTabs',
          tab: 'exam',
        },
      });
    }
  }

  // ==================== EVENT 2: DAILY STUDY REMINDER ====================

  async scheduleDailyReminder() {
    const isScheduled = storage.getBoolean(KEYS.DAILY_REMINDER_SCHEDULED);
    
    if (!isScheduled) {
      // Get reminder time from storage (default: 20:00)
      const savedTime = storage.getString(NOTIFICATION_KEYS.DAILY_REMINDER_TIME) || NOTIFICATION_DEFAULTS.DAILY_REMINDER_TIME;
      const [h, m] = savedTime.split(':').map(Number);
      const hours = h;
      const minutes = m;

      // Schedule daily at user's selected time
      const now = new Date();
      const triggerDate = new Date();
      triggerDate.setHours(hours, minutes, 0, 0);
      
      // If the time today has passed, schedule for tomorrow
      if (triggerDate <= now) {
        triggerDate.setDate(triggerDate.getDate() + 1);
      }

      await notifee.createTriggerNotification(
        {
          id: 'daily_study_reminder',
          title: 'Ôn tập bài cũ nào!',
          body: 'Chỉ với 10–15 phút luyện tập mỗi ngày, tỉ lệ đỗ tăng tới 95%! Học ngay hôm nay để giữ phong độ!',
          data: {
            event: 'daily_study_reminder',
            screen: 'StudyScreen',
          },
          android: {
            channelId: this.channelId,
            smallIcon: 'ic_launcher',
          },
          ios: {
            sound: 'default',
          },
        },
        {
          type: TriggerType.TIMESTAMP,
          timestamp: triggerDate.getTime(),
          repeatFrequency: RepeatFrequency.DAILY,
        },
      );

      storage.set(KEYS.DAILY_REMINDER_SCHEDULED, true);
      console.log(`✅ Daily reminder scheduled at ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`);
    }
  }

  // ==================== EVENT 3: NO INTERACTION ====================

  async scheduleNoInteraction() {
    const lastOpen = this.getStorageDate(KEYS.LAST_OPEN_DATE);
    const hoursSinceOpen = lastOpen ? (new Date() - lastOpen) / (1000 * 60 * 60) : 0;

    if (hoursSinceOpen >= 6 && hoursSinceOpen <= 12) {
      const triggerDate = new Date();
      triggerDate.setHours(triggerDate.getHours() + 1); // Send in 1 hour

      await this.scheduleNotification({
        id: 'no_interaction',
        title: 'Ôn vài câu hôm nay nhé!',
        body: 'Ôn vài câu điểm liệt để tự tin hơn, chỉ 5 phút mỗi ngày!',
        data: {
          event: 'no_interaction',
          screen: 'StudyScreen',
        },
        triggerDate,
      });
    }
  }

  // ==================== EVENT 4: NO MOCK EXAM ====================

  async scheduleNoMockExam() {
    const daysActive = this.getStorageNumber(KEYS.TOTAL_DAYS_ACTIVE);
    const completedTopics = this.getStorageNumber(KEYS.COMPLETED_TOPICS);
    const hasTakenExam = storage.getBoolean(KEYS.HAS_TAKEN_MOCK_EXAM);

    if (daysActive >= 3 && completedTopics >= 50 && !hasTakenExam) {
      const triggerDate = new Date();
      triggerDate.setDate(triggerDate.getDate() + 1);
      triggerDate.setHours(14, 0, 0, 0);

      await this.scheduleNotification({
        id: 'no_mock_exam',
        title: 'Sẵn sàng thi thử chưa?',
        body: 'Làm đề thi thử để kiểm tra kiến thức & quen áp lực phòng thi. Thi thử ngay!',
        data: {
          event: 'no_mock_exam',
          screen: 'ExamScreen',
        },
        triggerDate,
      });
    }
  }

  // ==================== EVENT 5: DAILY HARD CHALLENGE ====================

  async scheduleDailyHardChallenge() {
    const lastPractice = this.getStorageDate(KEYS.LAST_PRACTICE_DATE);
    const daysSincePractice = this.getDaysSince(lastPractice);

    if (daysSincePractice >= 1) {
      const triggerDate = new Date();
      triggerDate.setDate(triggerDate.getDate() + 1);
      triggerDate.setHours(19, 0, 0, 0);

      await this.scheduleNotification({
        id: 'daily_hard_challenge',
        title: 'Bạn có chắc làm đúng câu này?',
        body: '70% người học mất điểm oan vì câu bẫy này. Bạn thì sao? Vào mục Câu hỏi khó để kiểm tra ngay!',
        data: {
          event: 'daily_hard_challenge',
          screen: 'HardScreen',
        },
        triggerDate,
      });
    }
  }

  // ==================== EVENT 6: USED APP 3+ DAYS ====================

  async scheduleThreeDaysStreak() {
    const consecutiveDays = this.getStorageNumber(KEYS.CONSECUTIVE_DAYS);

    if (consecutiveDays === 3) {
      await localNotificationService.showNotification({
        title: 'Duy trì 3 ngày liên tiếp!',
        body: 'Bạn đã học đều 3 ngày - tuyệt vời! Giữ phong độ - thử ôn Câu hỏi khó hoặc câu điểm liệt để thi đạt chắc chắn. Bắt đầu ngay!',
        data: {
          event: 'three_days_streak',
          screen: 'HardScreen',
        },
      });
    }
  }

  // ==================== EVENT 7: COURSE VIDEO PROMOTION ====================

  async scheduleCourseVideoPromo() {
    const firstInstall = this.getStorageDate(KEYS.FIRST_INSTALL_DATE);
    const daysSinceInstall = this.getDaysSince(firstInstall);

    // After 5 days
    if (daysSinceInstall === 5) {
      const triggerDate = new Date();
      triggerDate.setHours(triggerDate.getHours() + 2);

      await this.scheduleNotification({
        id: 'course_video_5days',
        title: 'Từ sa hình tới đường trường - học mọi lúc mọi nơi!',
        body: 'Xem ngay video hướng dẫn thực hành từ thầy giáo🚗. Nắm chắc kỹ thuật sa hình và đường trường, học bất cứ khi nào bạn rảnh. Mở app và luyện ngay!',
        data: {
          event: 'course_video_promo',
          screen: 'StudentTabs',
          tab: 'course',
        },
        triggerDate,
      });
    }

    // After 7 days
    if (daysSinceInstall === 7) {
      const triggerDate = new Date();
      triggerDate.setHours(triggerDate.getHours() + 2);

      await this.scheduleNotification({
        id: 'course_booking_7days',
        title: 'Đặt lịch học thực hành dễ dàng với Thầy giáo!',
        body: 'Tự do chọn giờ - chủ động lịch học - kết nối trực tiếp với thầy trên app',
        data: {
          event: 'course_booking_promo',
          screen: 'StudentTabs',
          tab: 'schedule',
        },
        triggerDate,
      });
    }
  }

  // ==================== EVENT 8: APP INACTIVE 5 DAYS ====================

  async scheduleInactive5Days() {
    const lastOpen = this.getStorageDate(KEYS.LAST_OPEN_DATE);
    const daysSinceOpen = this.getDaysSince(lastOpen);

    if (daysSinceOpen === 5) {
      await localNotificationService.showNotification({
        title: 'Vẫn ôn thi đều nhé!',
        body: 'Quay lại luyện vài câu - giữ đà thi đạt ngay lần đầu!',
        data: {
          event: 'inactive_5_days',
          screen: 'StudyScreen',
        },
      });
    }
  }

  // ==================== EVENT 9: APP INACTIVE 7 DAYS ====================

  async scheduleInactive7Days() {
    const lastOpen = this.getStorageDate(KEYS.LAST_OPEN_DATE);
    const daysSinceOpen = this.getDaysSince(lastOpen);

    if (daysSinceOpen === 7) {
      await localNotificationService.showNotification({
        title: 'Trở lại ôn thi ngay hôm nay!',
        body: 'Luật mới, mức phạt mới đã cập nhật rồi! Đừng để quên kiến thức.',
        data: {
          event: 'inactive_7_days',
          screen: 'StudentTabs',
          tab: 'exam',
        },
      });
    }
  }

  // ==================== TRACKING METHODS ====================

  trackAppOpen() {
    const today = new Date().toDateString();
    const lastOpen = this.getStorageDate(KEYS.LAST_OPEN_DATE);
    const lastOpenDate = lastOpen ? lastOpen.toDateString() : null;

    this.setStorageDate(KEYS.LAST_OPEN_DATE);

    // Update consecutive days
    if (lastOpenDate !== today) {
      const daysActive = this.getStorageNumber(KEYS.TOTAL_DAYS_ACTIVE);
      this.setStorageNumber(KEYS.TOTAL_DAYS_ACTIVE, daysActive + 1);

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toDateString();

      if (lastOpenDate === yesterdayStr) {
        // Consecutive day
        const consecutive = this.getStorageNumber(KEYS.CONSECUTIVE_DAYS);
        this.setStorageNumber(KEYS.CONSECUTIVE_DAYS, consecutive + 1);
      } else if (lastOpenDate !== today) {
        // Streak broken
        this.setStorageNumber(KEYS.CONSECUTIVE_DAYS, 1);
      }
    }
  }

  trackPractice() {
    this.setStorageDate(KEYS.LAST_PRACTICE_DATE);
  }

  trackTopicComplete() {
    const completed = this.getStorageNumber(KEYS.COMPLETED_TOPICS);
    this.setStorageNumber(KEYS.COMPLETED_TOPICS, completed + 1);
  }

  trackMockExamTaken() {
    storage.set(KEYS.HAS_TAKEN_MOCK_EXAM, true);
  }

  // ==================== MAIN SCHEDULER ====================

  async scheduleAll() {
    try {
      await this.scheduleAppInstalled();
      await this.scheduleDailyReminder();
      await this.scheduleNoInteraction();
      await this.scheduleNoMockExam();
      await this.scheduleDailyHardChallenge();
      await this.scheduleThreeDaysStreak();
      await this.scheduleCourseVideoPromo();
      await this.scheduleInactive5Days();
      await this.scheduleInactive7Days();

      console.log('✅ All notifications scheduled');
    } catch (error) {
      console.error('Error scheduling notifications:', error);
    }
  }

  async cancelAll() {
    try {
      await notifee.cancelAllNotifications();
      console.log('✅ All notifications cancelled');
    } catch (error) {
      console.error('Error cancelling notifications:', error);
    }
  }
}

export default new NotificationScheduler();
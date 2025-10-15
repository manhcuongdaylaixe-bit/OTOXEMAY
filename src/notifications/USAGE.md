# Notification System - Usage Examples

## 📱 Automatic Notifications (Đã tự động)

Hệ thống sẽ tự động gửi các notifications sau khi initialize:

### 1. Daily Study Reminder (20:00 mỗi ngày)
✅ **Tự động** - Không cần code thêm
- Gửi mỗi ngày lúc 20:00
- Nhắc user học 10-15 phút
- Tuân thủ quiet hours (nếu 20:00 trong quiet hours thì delay đến 07:15)

### 2. Inactive User Detection
✅ **Tự động** - Track khi user mở/đóng app
- 5 ngày không mở app → gửi "Vẫn ôn thi đều nhé!"
- 7 ngày không mở app → gửi "Đừng để kiến thức phai mờ!"
- Tự động cancel khi user quay lại

### 3. Streak Milestones
✅ **Tự động** - Track mỗi lần app opened
- 3 ngày liên tiếp → gửi "🎉 Bạn đã học 3 ngày liên tiếp!"
- 7 ngày liên tiếp → gửi "🔥 Chuỗi 7 ngày hoàn hảo!"

### 4. App Installed (First Time)
✅ **Tự động** - Gửi 1 giờ sau khi cài đặt
```javascript
// Đã được trigger tự động trong setupNotifications()
// Không cần code thêm
```

## 🎯 Manual Triggers (Cần trigger từ code)

### 5. Schedule Published (Admin publishes schedule)

```javascript
import {EventEngine} from './src/notifications';

// Trong screen hoặc function khi admin publish schedule
const publishSchedule = async (scheduleData) => {
  try {
    // ... your publish logic
    await saveScheduleToDatabase(scheduleData);
    
    // Trigger notification for students
    await EventEngine.getInstance().triggerSchedulePublishedNotification({
      id: scheduleData.id,
      week: scheduleData.weekNumber,
      teacherName: scheduleData.teacherName || 'Thầy',
    });
    
    console.log('Schedule published notification sent');
  } catch (error) {
    console.error('Publish schedule error:', error);
  }
};
```

### 6. Booking Reminder (1 day before lesson)

```javascript
import {EventEngine} from './src/notifications';

// Trong booking screen khi student book lịch học
const bookLesson = async (bookingData) => {
  try {
    // ... your booking logic
    await saveBookingToDatabase(bookingData);
    
    // Schedule reminder for 1 day before at 9:00 AM
    await EventEngine.getInstance().triggerBookingReminderNotification({
      id: bookingData.id,
      time: bookingData.lessonTime, // ISO string: "2024-12-25T14:00:00.000Z"
      teacherName: bookingData.teacherName || 'Thầy',
    });
    
    console.log('Booking reminder scheduled');
  } catch (error) {
    console.error('Book lesson error:', error);
  }
};
```

## 👤 Update Account Type

Khi user login/logout hoặc thay đổi role:

```javascript
import {EventEngine} from './src/notifications';

// Trong login screen
const handleLogin = async (userData) => {
  try {
    // ... your login logic
    
    // Determine account type
    const accountType = userData.role === 'admin' ? 'ADMIN' : 
                       userData.role === 'student' ? 'STUDENT' : 'GUEST';
    
    // Update notification system
    EventEngine.getInstance().setAccountType(accountType);
    
    console.log('Account type updated:', accountType);
  } catch (error) {
    console.error('Login error:', error);
  }
};

// Trong logout
const handleLogout = async () => {
  try {
    // ... your logout logic
    
    // Reset to GUEST
    EventEngine.getInstance().setAccountType('GUEST');
    
    console.log('Account type reset to GUEST');
  } catch (error) {
    console.error('Logout error:', error);
  }
};
```

## 🔍 Debug & Monitoring

### Check Scheduled Notifications

```javascript
import {SchedulerService} from './src/notifications';

// Xem tất cả notifications đã schedule
const checkScheduled = () => {
  const scheduled = SchedulerService.getInstance().getScheduledNotifications();
  console.log('Scheduled notifications:', scheduled);
  
  scheduled.forEach(notif => {
    console.log(`- ${notif.eventName} at ${new Date(notif.scheduledTime)}`);
  });
};
```

### Check Notification History

```javascript
import {NotificationStorage} from './src/notifications';

// Xem lịch sử notifications đã gửi
const checkHistory = () => {
  const history = NotificationStorage.getHistory();
  console.log('Notification history (last 100):', history);
  
  history.forEach(item => {
    console.log(`- ${item.eventName} at ${new Date(item.timestamp)}`);
  });
};
```

### Check User Stats

```javascript
import {NotificationStorage} from './src/notifications';

// Xem streak và stats
const checkUserStats = () => {
  const streak = NotificationStorage.getUserStreakDays();
  const daysSinceLastOpen = NotificationStorage.getDaysSinceLastOpen();
  const countToday = NotificationStorage.getCountToday();
  const countWeek = NotificationStorage.getCountWeek();
  
  console.log('User Stats:', {
    streak,
    daysSinceLastOpen,
    notificationsToday: countToday,
    notificationsThisWeek: countWeek,
  });
};
```

### Check Frequency Limits

```javascript
import {NotificationStorage} from './src/notifications';

// Kiểm tra xem có thể gửi notification không
const canSendNotification = () => {
  const countToday = NotificationStorage.getCountToday();
  const countWeek = NotificationStorage.getCountWeek();
  
  const canSend = countToday < 2 && countWeek < 10;
  
  console.log('Can send notification:', canSend);
  console.log(`- Today: ${countToday}/2`);
  console.log(`- Week: ${countWeek}/10`);
  
  return canSend;
};
```

## 🛠️ Manual Operations

### Cancel a Notification

```javascript
import {SchedulerService} from './src/notifications';

// Cancel notification theo ID
const cancelNotification = async (notificationId) => {
  await SchedulerService.getInstance().cancelNotification(notificationId);
  console.log('Notification cancelled:', notificationId);
};
```

### Cancel All Scheduled

```javascript
import {SchedulerService} from './src/notifications';

// Cancel tất cả scheduled notifications
const cancelAll = async () => {
  await SchedulerService.getInstance().cancelAllScheduled();
  console.log('All notifications cancelled');
};
```

### Clear All Data

```javascript
import {NotificationStorage} from './src/notifications';

// Xóa toàn bộ notification data (history, counts, etc.)
const clearAllData = () => {
  NotificationStorage.clearAll();
  console.log('All notification data cleared');
};
```

### Reset User Streak

```javascript
import {NotificationStorage} from './src/notifications';

// Reset streak về 0
const resetStreak = () => {
  NotificationStorage.resetUserStreakDays();
  console.log('User streak reset');
};
```

## 📊 Testing Scenarios

### Test Case 1: Daily Reminder
```javascript
// Check if daily reminder is scheduled
import {NotificationStorage} from './src/notifications';

const testDailyReminder = () => {
  const scheduled = SchedulerService.getInstance().getScheduledNotifications();
  const dailyReminder = scheduled.find(n => 
    n.eventName.includes('Daily Study Reminder')
  );
  
  if (dailyReminder) {
    console.log('✓ Daily reminder scheduled for:', 
      new Date(dailyReminder.scheduledTime)
    );
  } else {
    console.log('✗ Daily reminder not scheduled');
  }
};
```

### Test Case 2: Inactive Detection
```javascript
// Manually set last open time to 6 days ago
import {NotificationStorage} from './src/notifications';

const testInactiveDetection = () => {
  const sixDaysAgo = Date.now() - (6 * 24 * 60 * 60 * 1000);
  NotificationStorage.setUserLastOpenTime(sixDaysAgo);
  
  const daysSince = NotificationStorage.getDaysSinceLastOpen();
  console.log('Days since last open:', daysSince); // Should be 6
  
  // Restart app to trigger inactive check
  // EventEngine.getInstance().checkInactiveUser() will detect and send notification
};
```

### Test Case 3: Streak Milestone
```javascript
// Manually set streak to 2
import {NotificationStorage} from './src/notifications';

const testStreakMilestone = () => {
  NotificationStorage.setUserStreakDays(2);
  console.log('Streak set to 2');
  
  // Open app tomorrow → streak becomes 3 → milestone notification
  // Or manually trigger:
  NotificationStorage.incrementUserStreakDays(); // Now 3
  EventEngine.getInstance().checkStreakMilestones(); // Will send 3-day milestone
};
```

## 🚨 Error Handling

```javascript
import {initializeNotifications} from './src/notifications';

const setupNotifications = async () => {
  try {
    await initializeNotifications('STUDENT');
    console.log('✓ Notifications ready');
  } catch (error) {
    console.error('✗ Notification setup failed:', error);
    
    // Show user-friendly error
    Alert.alert(
      'Notification Setup Failed',
      'Some features may not work properly. Please restart the app.',
      [{text: 'OK'}]
    );
  }
};
```

## 📝 Best Practices

1. **Always check if initialized**
   ```javascript
   if (EventEngine.getInstance().isReady()) {
     // Safe to use
   }
   ```

2. **Handle errors gracefully**
   ```javascript
   try {
     await EventEngine.getInstance().triggerBookingReminder(data);
   } catch (error) {
     console.error('Failed to trigger notification:', error);
     // Continue app flow, don't crash
   }
   ```

3. **Update account type after login/logout**
   ```javascript
   EventEngine.getInstance().setAccountType('STUDENT');
   ```

4. **Test on real devices** - Notifications work differently on simulators

5. **Check logs** - All services log with prefixes: [FCM], [Notifee], [Scheduler], [EventEngine]

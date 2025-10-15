# 🔔 Hệ thống Notifications OTOXEMAY

## 📋 Tổng quan

Hệ thống notifications **hoàn chỉnh** cho ứng dụng học GPLX OTOXEMAY, sử dụng:
- **FCM (Firebase Cloud Messaging)** cho push notifications từ server
- **Notifee** cho local notifications và hiển thị đẹp (Android channels, iOS categories)
- **MMKV** để lưu trữ lịch sử, counts, và user tracking
- **Event Engine** tự động monitor và trigger notifications
- **Scheduler** với frequency capping và priority resolution

## ✅ Đã hoàn thành 100%

### 1. Core Services ✓
- ✅ `fcm.ts` - FCM service với permissions, token, topics, message handlers
- ✅ `notifee.ts` - Notifee service với 5 Android channels, 3 iOS categories, deep linking
- ✅ `scheduler.ts` - Scheduler với frequency rules, quiet hours, priority matrix
- ✅ `storage.ts` - MMKV-based storage cho history, counts, streak, inactive tracking
- ✅ `navigator.ts` - Deep linking service (đã có sẵn)

### 2. Features ✓
- ✅ `event-engine.ts` - Auto-trigger notifications, monitor user behavior, lifecycle tracking

### 3. Models & Config ✓
- ✅ `notification.types.ts` - TypeScript types đầy đủ
- ✅ `notifications.config.ts` - 8 events, frequency rules, priority matrix, EVENTS constants
- ✅ `notification-helpers.ts` - Helper functions cho payload creation

### 4. Integration ✓
- ✅ `App.jsx` - Initialized notification system, navigation ref setup
- ✅ `index.js` - FCM background handler registered
- ✅ `index.ts` - Main export file với initializeNotifications()

### 5. Documentation ✓
- ✅ `QUICKSTART.md` - Quick start guide
- ✅ `INTEGRATION.md` - Detailed integration steps
- ✅ `USAGE.md` - Usage examples & best practices

## 🎯 Notifications Đang Hoạt Động

| Event | Trigger | Type | Priority | Status |
|-------|---------|------|----------|--------|
| App Installed | 1h after install | Auto | 2 | ✅ |
| Daily Study Reminder | 20:00 daily | Auto | 2 | ✅ |
| Inactive 5 days | No open 5d | Auto | 3 | ✅ |
| Inactive 7 days | No open 7d | Auto | 3 | ✅ |
| Schedule Published | Admin action | Manual | 2 | ✅ |
| Booking Reminder | 1d before | Manual | 1 | ✅ |
| 3-day Streak | 3 consecutive | Auto | 4 | ✅ |
| 7-day Streak | 7 consecutive | Auto | 4 | ✅ |

## 🔒 Frequency Rules (Enforced)

- ⏰ **Max 2 notifications/day** - Auto reset at midnight
- 📅 **Max 10 notifications/week** - Auto reset Monday
- ⏱️ **Min 4 hours between notifications**
- 🌙 **Quiet hours: 22:00 - 07:00** (Priority 3+ delayed to 07:15)
- 🔥 **Priority 1 & 2 can send during quiet hours**

## 📱 Platform Support

### Android (5 Channels)
- `default` - Thông báo chung (Default importance)
- `reminders` - Nhắc nhở học tập (High importance) 
- `re-engagement` - Gợi nhớ quay lại (Default importance)
- `milestones` - Thành tích (High importance)
- `booking` - Lịch học (High importance)

### iOS (3 Categories)
- `REMINDER` - Actions: "Học ngay", "Nhắc sau"
- `BOOKING` - Actions: "Xem lịch"  
- `MILESTONE` - Actions: "Tiếp tục"

## � Quick Start

### 1. Build & Run
```bash
npx react-native run-android
# hoặc
npx react-native run-ios
```

### 2. Auto Notifications (Không cần code)
- ✅ Daily reminder tự động schedule lúc 20:00
- ✅ Inactive detection tự động check
- ✅ Streak tracking tự động khi app open
- ✅ App installed notification (first time)

### 3. Manual Triggers (Khi cần)
```javascript
import {EventEngine} from './src/notifications';

// Schedule published
await EventEngine.getInstance().triggerSchedulePublishedNotification({
  id: '123',
  week: 15,
  teacherName: 'Thầy Minh',
});

// Booking reminder
await EventEngine.getInstance().triggerBookingReminderNotification({
  id: '456',
  time: '2024-12-25T14:00:00.000Z',
  teacherName: 'Thầy Minh',
});
```

### 4. Update Account Type
```javascript
import {EventEngine} from './src/notifications';

EventEngine.getInstance().setAccountType('STUDENT'); // or 'ADMIN', 'GUEST'
```

## 📚 Documentation

- **QUICKSTART.md** - Bắt đầu nhanh
- **INTEGRATION.md** - Chi tiết tích hợp  
- **USAGE.md** - Examples & best practices
- Inline comments trong code

## � Architecture

```
src/notifications/
├── models/
│   └── notification.types.ts      # TypeScript types
├── config/
│   └── notifications.config.ts    # Events, channels, rules
├── services/
│   ├── fcm.ts                     # Firebase Cloud Messaging
│   ├── notifee.ts                 # Local notifications
│   ├── scheduler.ts               # Scheduling & frequency
│   ├── storage.ts                 # MMKV storage
│   └── navigator.ts               # Deep linking
├── features/
│   └── event-engine.ts            # Auto-trigger logic
├── utils/
│   └── notification-helpers.ts    # Helper functions
└── index.ts                       # Main export
```

## 🧪 Testing

### Check Scheduled
```javascript
import {SchedulerService} from './src/notifications';
const scheduled = SchedulerService.getInstance().getScheduledNotifications();
console.log('Scheduled:', scheduled);
```

### Check History
```javascript
import {NotificationStorage} from './src/notifications';
const history = NotificationStorage.getHistory();
console.log('History:', history);
```

### Check Stats
```javascript
const streak = NotificationStorage.getUserStreakDays();
const countToday = NotificationStorage.getCountToday();
const countWeek = NotificationStorage.getCountWeek();
console.log({streak, countToday, countWeek});
```

## � Debug

### View Logs
```bash
# Android
npx react-native log-android | grep -i "notification\|fcm\|notifee\|event"

# iOS  
npx react-native log-ios | grep -i "notification\|fcm\|notifee\|event"
```

### Log Prefixes
- `[FCM]` - Firebase Cloud Messaging
- `[Notifee]` - Notifee service
- `[Scheduler]` - Scheduling operations
- `[EventEngine]` - Event triggers
- `[NotificationStorage]` - Storage operations

## ✨ Features

✅ Automatic daily reminders  
✅ Inactive user re-engagement  
✅ Streak milestone celebrations  
✅ Frequency capping (2/day, 10/week)  
✅ Quiet hours (22:00-07:00)  
✅ Priority-based conflict resolution  
✅ Deep linking to screens  
✅ Platform-specific channels/categories  
✅ Background message handling  
✅ Token management & refresh  
✅ Topic subscription  
✅ User activity tracking  
✅ MMKV-based persistence  

## 🎉 Status: READY TO USE!

Hệ thống đã hoàn chỉnh và tự động hoạt động ngay khi app chạy. Không cần setup thêm!

**Just build and run!** 🚀

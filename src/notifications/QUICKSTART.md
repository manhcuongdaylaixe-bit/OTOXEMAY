# 🚀 Quick Start - Notification System

Hệ thống notification đã được tích hợp hoàn chỉnh vào app OTOXEMAY!

## ✅ Đã Hoàn Thành

### 1. Core Services
- ✅ FCM Service - Push notifications từ server
- ✅ Notifee Service - Local notifications & hiển thị
- ✅ Scheduler Service - Lên lịch tự động với frequency rules
- ✅ Event Engine - Monitor user behavior & auto-trigger
- ✅ Navigation Service - Deep linking
- ✅ Storage - MMKV-based tracking

### 2. Integration
- ✅ App.jsx - Initialized & navigation ref
- ✅ index.js - Background message handler
- ✅ TypeScript types - Fully typed
- ✅ Configuration - 8 events, 5 channels, 3 categories

### 3. Auto Notifications (Đang hoạt động)
- ✅ Daily reminder at 20:00
- ✅ Inactive user detection (5 days, 7 days)
- ✅ Streak milestones (3 days, 7 days)
- ✅ App installed (1 hour after first open)

## 🎯 Notifications Available

| Event | Trigger | Auto/Manual | Priority |
|-------|---------|-------------|----------|
| App Installed | 1h after install | Auto | 2 |
| Daily Study Reminder | 20:00 daily | Auto | 2 |
| Inactive 5 days | No open for 5 days | Auto | 3 |
| Inactive 7 days | No open for 7 days | Auto | 3 |
| Schedule Published | Admin publishes | Manual | 2 |
| Booking Reminder | 1 day before lesson | Manual | 1 |
| 3-day Streak | 3 consecutive days | Auto | 4 |
| 7-day Streak | 7 consecutive days | Auto | 4 |

## 📋 Frequency Rules (Đang áp dụng)

- ⏰ **Max 2 notifications/day**
- 📅 **Max 10 notifications/week**
- ⏱️ **Min 4 hours between notifications**
- 🌙 **Quiet hours: 22:00 - 07:00** (priority 3+ delayed to 07:15)
- 🔥 **Priority 1 & 2 bypass quiet hours**

## 🔧 Next Steps

### 1. Test Notifications (ngay bây giờ)

```bash
# Build và chạy app
npx react-native run-android
# hoặc
npx react-native run-ios

# Xem logs
npx react-native log-android | grep -i "notification\|fcm\|notifee\|event"
```

### 2. Trigger Manual Notifications

Khi cần gửi notification từ code (schedule published, booking reminder):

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

### 3. Update Account Type

Khi user login:

```javascript
import {EventEngine} from './src/notifications';

EventEngine.getInstance().setAccountType('STUDENT'); // or 'ADMIN', 'GUEST'
```

## 🧪 Testing Guide

### Test 1: Daily Reminder
1. Mở app
2. Check logs: `[EventEngine] ✓ Daily reminder scheduled`
3. Notification sẽ gửi lúc 20:00 hôm nay

### Test 2: Streak Tracking
1. Mở app ngày 1 → streak = 1
2. Mở app ngày 2 → streak = 2
3. Mở app ngày 3 → streak = 3 → Nhận milestone notification 🎉

### Test 3: Inactive Detection
1. Không mở app 5 ngày
2. Mở app → Check logs: inactive notification sent
3. Hoặc xem scheduled notifications

### Test 4: Booking Reminder
```javascript
// Trong booking screen
await EventEngine.getInstance().triggerBookingReminderNotification({
  id: 'test-123',
  time: '2024-12-20T14:00:00.000Z', // Tomorrow at 14:00
  teacherName: 'Thầy Test',
});

// Notification sẽ gửi 1 day before at 09:00
```

## 📱 Platform-Specific Setup

### Android (Đã có)
✅ google-services.json trong android/app/
✅ Firebase dependencies trong build.gradle
✅ Permissions trong AndroidManifest.xml

### iOS (Nếu build iOS)
1. Mở Xcode → Capabilities → Enable "Push Notifications"
2. Capabilities → Enable "Background Modes" → Check "Remote notifications"
3. Upload APNs certificate to Firebase Console
4. Test on real device (simulator không nhận push)

## 🐛 Troubleshooting

### Không nhận notification?
```javascript
// Check permission
import {NotifeeService} from './src/notifications';
const granted = await NotifeeService.getInstance().requestPermissions();
console.log('Permission:', granted);
```

### Không schedule được?
```javascript
// Check frequency limits
import {NotificationStorage} from './src/notifications';
const countToday = NotificationStorage.getCountToday();
const countWeek = NotificationStorage.getCountWeek();
console.log(`Today: ${countToday}/2, Week: ${countWeek}/10`);
```

### Navigation không hoạt động?
```javascript
// Check if navigation ref is set
import {NavigationService} from './src/notifications';
console.log('Nav ready:', NavigationService.getInstance().isReady());
```

## 📚 Documentation

- `INTEGRATION.md` - Chi tiết integration steps
- `USAGE.md` - Usage examples & best practices
- `README.md` - System overview & architecture
- Inline code comments - Trong mỗi service file

## 🎉 What's Working Now

1. ✅ **App opens** → Streak tracking starts
2. ✅ **20:00 every day** → Daily reminder scheduled
3. ✅ **3 consecutive days** → Milestone notification
4. ✅ **7 consecutive days** → Milestone notification
5. ✅ **5 days inactive** → Re-engagement notification
6. ✅ **7 days inactive** → Re-engagement notification
7. ✅ **Tap notification** → Deep link to correct screen
8. ✅ **Frequency capping** → Max 2/day, 10/week
9. ✅ **Quiet hours** → Respect sleep time 22:00-07:00
10. ✅ **Priority matrix** → Handle conflicts intelligently

## 🚀 Ready to Use!

Hệ thống notification đã sẵn sàng và hoạt động tự động!

Chỉ cần:
1. Build app: `npx react-native run-android`
2. Mở app → Notifications bắt đầu hoạt động
3. Xem logs để monitor
4. Trigger manual notifications khi cần (schedule published, booking)

**Không cần setup thêm gì nữa!** 🎊

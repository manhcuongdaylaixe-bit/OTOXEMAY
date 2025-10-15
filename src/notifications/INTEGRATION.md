# Integration Guide

## Bước 1: Cập nhật index.js (Background Handler)

Mở file `index.js` ở root project và thêm background message handler:

```javascript
import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import messaging from '@react-native-firebase/messaging';
import {handleBackgroundMessage} from './src/notifications';

// Register background handler
messaging().setBackgroundMessageHandler(handleBackgroundMessage);

AppRegistry.registerComponent(appName, () => App);
```

## Bước 2: Cập nhật App.tsx (hoặc App.jsx)

Mở file `App.tsx` (hoặc `App.jsx`) và thêm notification initialization:

```typescript
import React, {useEffect, useRef} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {initializeNotifications, NavigationService, EventEngine} from './src/notifications';

function App() {
  const navigationRef = useRef(null);

  useEffect(() => {
    // Set navigation reference
    if (navigationRef.current) {
      NavigationService.getInstance().setNavigationRef(navigationRef.current);
    }

    // Initialize notifications
    const initNotifications = async () => {
      try {
        // Determine account type from your auth state
        // const accountType = userIsAdmin ? 'ADMIN' : 'STUDENT';
        const accountType = 'STUDENT'; // Default
        
        await initializeNotifications(accountType);
        
        // Trigger app installed notification (first time only)
        const isFirstTime = true; // Check from your app state
        if (isFirstTime) {
          EventEngine.getInstance().triggerAppInstalledNotification();
        }
      } catch (error) {
        console.error('Notification init error:', error);
      }
    };

    initNotifications();

    // Cleanup on unmount
    return () => {
      EventEngine.getInstance().cleanup();
    };
  }, []);

  return (
    <NavigationContainer ref={navigationRef}>
      {/* Your navigation structure */}
    </NavigationContainer>
  );
}

export default App;
```

## Bước 3: Xác định AccountType

Trong component nơi user login hoặc thay đổi role:

```typescript
import {EventEngine} from './src/notifications';

// Khi user login
const handleLogin = async (user) => {
  // ... your login logic
  
  const accountType = user.role === 'admin' ? 'ADMIN' : 'STUDENT';
  EventEngine.getInstance().setAccountType(accountType);
};
```

## Bước 4: Trigger notifications từ app

### Khi teacher publish schedule:

```typescript
import {EventEngine} from './src/notifications';

const publishSchedule = async (scheduleData) => {
  // ... publish logic
  
  // Trigger notification
  await EventEngine.getInstance().triggerSchedulePublishedNotification({
    id: scheduleData.id,
    week: scheduleData.week,
    teacherName: scheduleData.teacherName,
  });
};
```

### Khi student book lịch học:

```typescript
import {EventEngine} from './src/notifications';

const bookLesson = async (bookingData) => {
  // ... booking logic
  
  // Trigger reminder notification
  await EventEngine.getInstance().triggerBookingReminderNotification({
    id: bookingData.id,
    time: bookingData.time, // ISO string
    teacherName: bookingData.teacherName,
  });
};
```

## Bước 5: iOS Setup (nếu build iOS)

### 5.1. Thêm capabilities trong Xcode:
- Push Notifications
- Background Modes → Remote notifications

### 5.2. Cập nhật Info.plist:
```xml
<key>UIBackgroundModes</key>
<array>
  <string>remote-notification</string>
</array>
```

### 5.3. Request permission khi cần:
```typescript
import {NotifeeService} from './src/notifications';

const requestPermission = async () => {
  const granted = await NotifeeService.getInstance().requestPermissions();
  console.log('Notification permission:', granted);
};
```

## Bước 6: Android Setup

### 6.1. Đảm bảo google-services.json đã có trong `android/app/`

### 6.2. Build và test:
```bash
cd android
./gradlew clean
cd ..
npx react-native run-android
```

## Test Notifications

### Test Daily Reminder (20:00):
- Daily reminder sẽ tự động schedule mỗi ngày lúc 20:00
- Kiểm tra logs để xem scheduled time

### Test Inactive User (5 days):
- Không mở app trong 5 ngày
- Notification sẽ trigger tự động

### Test Streak Milestone:
- Mở app liên tục 3 ngày → nhận milestone 3-day
- Mở app liên tục 7 ngày → nhận milestone 7-day

### Test Booking Reminder:
- Book một lịch học
- Notification sẽ gửi 1 ngày trước, lúc 9:00 sáng

## Debug

Xem logs trong console:
```bash
# Android
npx react-native log-android | grep -i "notification\|fcm\|notifee\|event"

# iOS
npx react-native log-ios | grep -i "notification\|fcm\|notifee\|event"
```

## Frequency Rules Đang Áp Dụng

- **Max 2 notifications/ngày**
- **Max 10 notifications/tuần**
- **Min 4 giờ giữa các notifications**
- **Quiet hours: 22:00 - 07:00** (priority 3+ sẽ delay đến 07:15)
- **Priority 1 & 2 có thể gửi trong quiet hours**

## Tắt notifications (nếu cần)

```typescript
import {SchedulerService} from './src/notifications';

// Cancel all scheduled
await SchedulerService.getInstance().cancelAllScheduled();

// Clear storage
import {NotificationStorage} from './src/notifications';
NotificationStorage.clearAll();
```

## Kiểm tra scheduled notifications

```typescript
import {SchedulerService} from './src/notifications';

const scheduled = SchedulerService.getInstance().getScheduledNotifications();
console.log('Scheduled notifications:', scheduled);
```

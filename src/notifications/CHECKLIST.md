# ✅ Notification System Checklist

## Pre-Flight Checklist

Đánh dấu ✅ khi hoàn thành:

### 📦 Dependencies
- [x] @react-native-firebase/app installed
- [x] @react-native-firebase/messaging installed  
- [x] @notifee/react-native installed
- [x] zod installed
- [x] date-fns installed

### 🔧 Android Setup
- [ ] google-services.json exists in `android/app/`
- [ ] Firebase dependencies in `android/app/build.gradle`
- [ ] Permissions in `AndroidManifest.xml`
- [ ] Test build: `cd android && ./gradlew clean && cd .. && npx react-native run-android`

### 🍎 iOS Setup (if building iOS)
- [ ] Xcode → Capabilities → "Push Notifications" enabled
- [ ] Xcode → Capabilities → "Background Modes" → "Remote notifications" checked
- [ ] GoogleService-Info.plist in `ios/` folder
- [ ] APNs certificate uploaded to Firebase Console
- [ ] Pod install: `cd ios && pod install && cd ..`
- [ ] Test build: `npx react-native run-ios`

### 📝 Code Integration
- [x] `App.jsx` updated with notification initialization
- [x] `index.js` updated with background handler
- [x] Navigation ref passed to NavigationService
- [x] All notification files created in `src/notifications/`

### 🎯 Testing Steps

#### Test 1: App Opens & Initialization
```bash
# Run app
npx react-native run-android

# Check logs (should see):
# [FCM] Initializing...
# [FCM] ✓ Initialized successfully
# [Notifee] Initializing...
# [Notifee] ✓ Initialized successfully
# [EventEngine] Initializing for account type: STUDENT
# [EventEngine] ✓ Initialized
```
- [ ] App opens without errors
- [ ] Logs show successful initialization
- [ ] No crash on startup

#### Test 2: Daily Reminder Scheduled
```bash
# Check logs after app open:
# [EventEngine] Setting up daily reminder at 20:00
# [Scheduler] Scheduling notification: Daily Study Reminder at [date]
# [EventEngine] ✓ Daily reminder scheduled
```
- [ ] Daily reminder scheduled for 20:00
- [ ] Can see in scheduled notifications

#### Test 3: Streak Tracking
```javascript
// In console or add to test screen
import {NotificationStorage} from './src/notifications';
console.log('Streak:', NotificationStorage.getUserStreakDays());
```
- [ ] Day 1: Open app → Streak = 1
- [ ] Day 2: Open app → Streak = 2  
- [ ] Day 3: Open app → Streak = 3 → Milestone notification 🎉

#### Test 4: Check Scheduled Notifications
```javascript
import {SchedulerService} from './src/notifications';
const scheduled = SchedulerService.getInstance().getScheduledNotifications();
console.log('Scheduled:', scheduled);
```
- [ ] Daily reminder appears in list
- [ ] Scheduled time is correct

#### Test 5: Frequency Limits
```javascript
import {NotificationStorage} from './src/notifications';
console.log('Today:', NotificationStorage.getCountToday(), '/2');
console.log('Week:', NotificationStorage.getCountWeek(), '/10');
```
- [ ] Counts increase after notification sent
- [ ] Counts reset at midnight (daily)
- [ ] Counts reset on Monday (weekly)

#### Test 6: Manual Trigger - Schedule Published
```javascript
import {EventEngine} from './src/notifications';

// Trigger in appropriate screen
await EventEngine.getInstance().triggerSchedulePublishedNotification({
  id: 'test-123',
  week: 15,
  teacherName: 'Thầy Test',
});
```
- [ ] Notification appears immediately
- [ ] Deep linking works when tapped
- [ ] Respects frequency limits

#### Test 7: Manual Trigger - Booking Reminder
```javascript
import {EventEngine} from './src/notifications';

// Schedule for tomorrow
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
tomorrow.setHours(14, 0, 0, 0);

await EventEngine.getInstance().triggerBookingReminderNotification({
  id: 'booking-456',
  time: tomorrow.toISOString(),
  teacherName: 'Thầy Test',
});
```
- [ ] Reminder scheduled for 1 day before at 09:00
- [ ] Appears in scheduled notifications list

#### Test 8: Navigation Service
```javascript
import {NavigationService} from './src/notifications';
console.log('Nav ready:', NavigationService.getInstance().isReady());
```
- [ ] Returns true after app fully loaded
- [ ] Navigation works when notification tapped
- [ ] Deep links to correct screen

#### Test 9: Account Type Update
```javascript
import {EventEngine} from './src/notifications';

// Test changing account type
EventEngine.getInstance().setAccountType('ADMIN');
console.log('[Test] Account type changed to ADMIN');

// Change back
EventEngine.getInstance().setAccountType('STUDENT');
```
- [ ] Account type changes successfully
- [ ] Logs show change
- [ ] Events filtered by account type

#### Test 10: Inactive User Detection
```javascript
// Manually set last open to 6 days ago
import {NotificationStorage} from './src/notifications';
const sixDaysAgo = Date.now() - (6 * 24 * 60 * 60 * 1000);
NotificationStorage.setUserLastOpenTime(sixDaysAgo);

// Restart app or call manually
import {EventEngine} from './src/notifications';
EventEngine.getInstance().checkInactiveUser();
```
- [ ] Detects 5+ days inactive
- [ ] Sends appropriate notification
- [ ] Cancels when user returns

### 📱 Device Testing

#### Android
- [ ] Real device: Notifications appear
- [ ] Background: Notifications work
- [ ] Killed: Notifications work
- [ ] Foreground: Notifications display
- [ ] Tap: Navigation works
- [ ] Actions: Button actions work
- [ ] Sound: Plays notification sound
- [ ] Vibration: Device vibrates

#### iOS (if applicable)
- [ ] Real device (simulator won't get push): Notifications appear
- [ ] Background: Notifications work
- [ ] Killed: Notifications work
- [ ] Foreground: Notifications display
- [ ] Tap: Navigation works
- [ ] Actions: Button actions work
- [ ] Sound: Plays notification sound
- [ ] Badge: Updates app icon badge

### 🐛 Debug Checklist

If notifications not working:

#### Permission Issues
```javascript
import {NotifeeService} from './src/notifications';
const granted = await NotifeeService.getInstance().requestPermissions();
console.log('Permission granted:', granted);
```
- [ ] Check if permission granted
- [ ] Request permission if not granted
- [ ] Check device settings

#### FCM Token Issues
```javascript
import {FCMService} from './src/notifications';
const token = await FCMService.getInstance().getFCMToken();
console.log('FCM Token:', token);
```
- [ ] Token generated successfully
- [ ] Token not null/undefined
- [ ] Token saved to storage

#### Frequency Limit Hit
```javascript
import {NotificationStorage} from './src/notifications';
const countToday = NotificationStorage.getCountToday();
const countWeek = NotificationStorage.getCountWeek();
console.log(`Limits: ${countToday}/2 today, ${countWeek}/10 week`);

// Clear if needed for testing
NotificationStorage.clearAll();
```
- [ ] Check if limits exceeded
- [ ] Clear counts for testing
- [ ] Verify reset logic

#### Quiet Hours
```javascript
const now = new Date();
const hour = now.getHours();
const isQuietTime = hour >= 22 || hour < 7;
console.log('Is quiet hours:', isQuietTime);
```
- [ ] Check if in quiet hours (22:00-07:00)
- [ ] Low priority notifications delayed
- [ ] High priority (1-2) still sends

#### Navigation Not Working
```javascript
import {NavigationService} from './src/notifications';
const navReady = NavigationService.getInstance().isReady();
console.log('Navigation ready:', navReady);

// Check ref
import {navigationRef} from './App';
console.log('Ref current:', !!navigationRef.current);
```
- [ ] Navigation service initialized
- [ ] Ref set correctly
- [ ] Navigation container mounted

### 📊 Performance Checklist

- [ ] App startup time not significantly increased
- [ ] No memory leaks from listeners
- [ ] No excessive logging in production
- [ ] Storage size reasonable (< 1MB for notifications)
- [ ] Battery impact minimal

### 🔒 Security Checklist

- [ ] FCM server key secured (not in code)
- [ ] google-services.json in .gitignore (if needed)
- [ ] No sensitive data in notification payloads
- [ ] Deep links validated before navigation
- [ ] User data privacy respected

### 📚 Documentation Checklist

- [x] README.md explains system
- [x] QUICKSTART.md for quick setup
- [x] INTEGRATION.md for detailed steps
- [x] USAGE.md with examples
- [x] COMPLETION_SUMMARY.md with overview
- [x] Code comments in all files
- [x] TypeScript types documented

## ✅ Final Verification

When all above items checked:

```bash
# Clean build
cd android && ./gradlew clean && cd ..
rm -rf node_modules && npm install

# Fresh install
npx react-native run-android --reset-cache

# Watch logs
npx react-native log-android | grep -i "notification\|fcm\|notifee\|event"
```

- [ ] Clean build successful
- [ ] App runs without errors
- [ ] Notifications appear at scheduled times
- [ ] Deep linking works
- [ ] Frequency rules enforced
- [ ] All events working

## 🎉 System Ready!

When all items above are ✅, your notification system is **production ready**!

---

**Need help?** Check:
1. Console logs with prefixes: [FCM], [Notifee], [Scheduler], [EventEngine]
2. USAGE.md for code examples
3. INTEGRATION.md for setup steps
4. Firebase Console for FCM issues
5. Device notification settings

**Common issues:**
- Permission denied → Request in settings
- Token null → Check Firebase setup
- No notifications → Check frequency limits
- Navigation fails → Check nav ref setup
- Quiet hours → Check time and priority

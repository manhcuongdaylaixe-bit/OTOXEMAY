# Firebase Configuration

This folder contains Firebase services configuration for the OTOXEMAY application.

## Services Included

### 1. Authentication Service (`authService.js`)
- Phone number authentication with OTP
- Email/password authentication
- User profile management
- Password reset functionality
- User session management

### 2. Messaging Service (`messagingService.js`)
- Push notifications
- FCM token management
- Topic subscriptions
- Background message handling
- Notification permission requests

### 3. Configuration (`config.js`)
- Firebase app initialization
- Environment-based configuration
- Service exports

## Setup Instructions

### 1. Install Required Dependencies

```bash
npm install @react-native-firebase/app @react-native-firebase/auth @react-native-firebase/messaging
```

### 2. iOS Setup

Add the following to your `ios/Podfile`:

```ruby
pod 'Firebase', :modular_headers => true
pod 'FirebaseCoreInternal', :modular_headers => true
pod 'GoogleUtilities', :modular_headers => true
```

### 3. Android Setup

Add to `android/app/build.gradle`:

```gradle
implementation 'com.google.firebase:firebase-bom:32.0.0'
implementation 'com.google.firebase:firebase-auth'
implementation 'com.google.firebase:firebase-messaging'
```

### 4. Configuration Files

**iOS**: Your `GoogleService-Info.plist` is already configured ✅
**Android**: You'll need to add `google-services.json` to `android/app/` folder

The React Native Firebase library automatically reads configuration from these files, so no manual config needed!

## Usage Examples

### Authentication

```javascript
import { AuthService } from '../firebase';

// Sign in with phone number
const confirmation = await AuthService.signInWithPhoneNumber('+1234567890');
const result = await AuthService.confirmOTP(confirmation, '123456');

// Sign in with email/password
const user = await AuthService.signInWithEmailAndPassword('user@example.com', 'password');

// Sign out
await AuthService.signOut();
```

### Messaging

```javascript
import { MessagingService } from '../firebase';

// Initialize messaging
const token = await MessagingService.initialize();

// Subscribe to topic
await MessagingService.subscribeToTopic('exam_updates');

// Send notification (requires backend)
await MessagingService.sendNotificationToServer(
  token,
  'New Exam Available',
  'Check out the latest driving exam questions!'
);
```

## Security Notes

- Never commit Firebase configuration secrets to version control
- Use environment variables for sensitive data
- Implement proper server-side validation
- Set up Firebase Security Rules for your database

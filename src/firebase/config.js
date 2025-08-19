import { initializeApp, getApps } from '@react-native-firebase/app';
import auth from '@react-native-firebase/auth';
import messaging from '@react-native-firebase/messaging';
import firestore from '@react-native-firebase/firestore';

// Firebase will automatically use GoogleService-Info.plist (iOS) and google-services.json (Android)
// No need to manually configure since React Native Firebase reads from these files automatically

// Initialize Firebase App (only if not already initialized)
let app;
if (getApps().length === 0) {
  app = initializeApp();
} else {
  app = getApps()[0];
}

// Export Firebase services
export { app, auth, messaging, firestore };
export default app;

import { initializeApp, getApps } from '@react-native-firebase/app';
import auth from '@react-native-firebase/auth';
import messaging from '@react-native-firebase/messaging';
import firestore from '@react-native-firebase/firestore';

let app;
if (getApps().length === 0) {
  app = initializeApp();
} else {
  app = getApps()[0];
}

// Export Firebase services
export { app, auth, messaging, firestore };
export default app;

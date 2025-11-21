import { initializeApp, getApps } from '@react-native-firebase/app';
import messaging from '@react-native-firebase/messaging';

let app;
if (getApps().length === 0) {
  app = initializeApp();
} else {
  app = getApps()[0];
}

// Export Firebase services
export { app, messaging };
export default app;

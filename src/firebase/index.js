// Firebase Services Exports
export { default as app } from './config';
export { default as AuthService } from './authService';
export { default as MessagingService } from './messagingService';
export { default as DatabaseService } from './databaseService';
export { default as RoleBasedAuthService } from './roleBasedAuthService';

// Re-export Firebase instances
export { auth, messaging, firestore } from './config';

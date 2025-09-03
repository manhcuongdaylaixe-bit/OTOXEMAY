import { auth } from './config';
import { Alert } from 'react-native';

/**
 * AuthService - Chỉ xử lý Firebase Authentication
 * Không xử lý Firestore hoặc business logic
 */
class AuthService {
  constructor() {
    this.auth = auth();
  }

  // Get current user
  getCurrentUser() {
    return this.auth.currentUser;
  }

  // Listen to auth state changes
  onAuthStateChanged(callback) {
    return this.auth.onAuthStateChanged(callback);
  }

  // Sign in with phone number - Returns confirmation object
  async signInWithPhoneNumber(phoneNumber) {
    try {
      const confirmation = await this.auth.signInWithPhoneNumber(phoneNumber);
      return confirmation;
    } catch (error) {
      console.error('Error sending OTP:', error);
      throw error;
    }
  }

  // Confirm OTP code - Returns user credential
  async confirmOTP(confirmation, code) {
    try {
      const result = await confirmation.confirm(code);
      return result;
    } catch (error) {
      console.error('Error confirming OTP:', error);
      throw error;
    }
  }

  // Sign in with email and password
  async signInWithEmailAndPassword(email, password) {
    try {
      const result = await this.auth.signInWithEmailAndPassword(email, password);
      return result;
    } catch (error) {
      console.error('Error signing in:', error);
      throw error;
    }
  }

  // Create user with email and password
  async createUserWithEmailAndPassword(email, password) {
    try {
      const result = await this.auth.createUserWithEmailAndPassword(email, password);
      return result;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  // Update user profile (Firebase Auth profile only)
  async updateProfile(displayName, photoURL = null) {
    try {
      const user = this.getCurrentUser();
      if (user) {
        await user.updateProfile({
          displayName,
          photoURL,
        });
        return user;
      }
      throw new Error('No user logged in');
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  }

  // Send password reset email
  async sendPasswordResetEmail(email) {
    try {
      await this.auth.sendPasswordResetEmail(email);
      Alert.alert('Success', 'Password reset email sent!');
    } catch (error) {
      console.error('Error sending password reset email:', error);
      throw error;
    }
  }

  // Sign out
  async signOut() {
    try {
      await this.auth.signOut();
      console.log('User signed out successfully');
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  }

  // Delete user account
  async deleteAccount() {
    try {
      const user = this.getCurrentUser();
      if (user) {
        await user.delete();
        console.log('User account deleted successfully');
      }
    } catch (error) {
      console.error('Error deleting account:', error);
      throw error;
    }
  }

  // Check if user is authenticated
  isAuthenticated() {
    return this.getCurrentUser() !== null;
  }

  // Get user ID token
  async getIdToken(forceRefresh = false) {
    try {
      const user = this.getCurrentUser();
      if (user) {
        return await user.getIdToken(forceRefresh);
      }
      return null;
    } catch (error) {
      console.error('Error getting ID token:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new AuthService();

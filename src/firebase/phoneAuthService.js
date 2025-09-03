import AuthService from './authService';
import DatabaseService from './databaseService';

/**
 * PhoneAuthService - High-level service cho Phone Authentication + Profile management
 * Sử dụng AuthService và DatabaseService để thực hiện business logic
 */
class PhoneAuthService {
  constructor() {
    this.authService = AuthService;
    this.databaseService = DatabaseService;
  }

  // Get current user
  getCurrentUser() {
    return this.authService.getCurrentUser();
  }

  // Tầng 1: Xác thực số điện thoại với Firebase
  async sendPhoneVerification(phoneNumber) {
    try {
      console.log('Sending phone verification to:', phoneNumber);
      const confirmation = await this.authService.signInWithPhoneNumber(phoneNumber);
      
      return {
        success: true,
        confirmationResult: confirmation,
        message: 'Mã OTP đã được gửi đến số điện thoại của bạn'
      };
    } catch (error) {
      console.error('Send phone verification error:', error);
      
      if (error.code === 'auth/too-many-requests') {
        throw new Error('Quá nhiều yêu cầu, vui lòng thử lại sau');
      } else if (error.code === 'auth/invalid-phone-number') {
        throw new Error('Số điện thoại không hợp lệ');
      }
      
      throw new Error('Không thể gửi mã OTP, vui lòng thử lại');
    }
  }

  // Xác thực OTP và lấy uid
  async verifyOTP(confirmationResult, otpCode) {
    try {
      console.log('Verifying OTP:', otpCode);
      const userCredential = await this.authService.confirmOTP(confirmationResult, otpCode);
      const user = userCredential.user;

      console.log('Phone verified successfully, uid:', user.uid);
      return {
        success: true,
        uid: user.uid,
        phoneNumber: user.phoneNumber,
        user
      };
    } catch (error) {
      console.error('OTP verification error:', error);
      
      if (error.code === 'auth/invalid-verification-code') {
        throw new Error('Mã OTP không chính xác');
      }
      
      throw error;
    }
  }

  // Tầng 2: Kiểm tra user trong Firestore
  async checkUserProfile(uid) {
    try {
      console.log('Checking user profile for uid:', uid);
      
      const result = await this.databaseService.getDocument(
        this.databaseService.COLLECTIONS.USERS,
        uid
      );

      if (result.exists) {
        console.log('User profile found:', result.data);
        return {
          exists: true,
          userData: result.data,
          isFirstTime: false
        };
      } else {
        console.log('User profile not found - first time login');
        return {
          exists: false,
          userData: null,
          isFirstTime: true
        };
      }
    } catch (error) {
      console.error('Error checking user profile:', error);
      throw new Error('Không thể kiểm tra thông tin người dùng');
    }
  }

  // Tạo profile user mới trong Firestore
  async createUserProfile(uid, userInfo) {
    try {
      console.log('Creating user profile for uid:', uid);
      
      const userProfile = {
        uid,
        phoneNumber: userInfo.phoneNumber,
        fullName: userInfo.fullName,
        province: userInfo.province,
        birthYear: userInfo.birthYear,
        type: userInfo.type || 'student', // Default là student
        isActive: true,
        isPhoneVerified: true,
      };

      await this.databaseService.createDocument(
        this.databaseService.COLLECTIONS.USERS,
        uid,
        userProfile
      );

      console.log('User profile created successfully');
      return {
        success: true,
        userData: userProfile
      };
    } catch (error) {
      console.error('Error creating user profile:', error);
      throw new Error('Không thể tạo thông tin người dùng');
    }
  }

  // Update user profile
  async updateUserProfile(uid, updates) {
    try {
      await this.databaseService.updateDocument(
        this.databaseService.COLLECTIONS.USERS,
        uid,
        updates
      );

      return { success: true };
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw new Error('Không thể cập nhật thông tin người dùng');
    }
  }

  // Sign out
  async signOut() {
    try {
      await this.authService.signOut();
      return { success: true };
    } catch (error) {
      console.error('Sign out error:', error);
      throw new Error('Không thể đăng xuất');
    }
  }

  // Listen to auth state changes
  onAuthStateChanged(callback) {
    return this.authService.onAuthStateChanged(callback);
  }
}

export default new PhoneAuthService();

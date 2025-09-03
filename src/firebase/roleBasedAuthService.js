import AuthService from './authService';
import DatabaseService from './databaseService';
import { USER_ROLES, hasPermission, isValidRole } from '../constants/roles';

class RoleBasedAuthService {
  constructor() {
    this.authService = AuthService;
    this.databaseService = DatabaseService;
  }

  // Register user with role
  async registerUser(userData) {
    try {
      const { phoneNumber, password, role = USER_ROLES.USER, ...profileData } = userData;
      
    //   // Validate role
    //   if (!isValidRole(role)) {
    //     throw new Error('Invalid user role');
    //   }
      
      // Create Firebase auth user
      let userCredential;
      if (phoneNumber && !password) {
        // Phone number registration (OTP flow)
        const confirmation = await this.authService.signInWithPhoneNumber(phoneNumber);
        return { confirmation, userData }; // Return for OTP verification
      } else if (userData.email && password) {
        // Email registration
        userCredential = await this.authService.createUserWithEmailAndPassword(userData.email, password);
      } else {
        throw new Error('Invalid registration data');
      }

      const user = userCredential.user;

      // Create user profile in database
      const userProfile = await this.databaseService.createUserProfile({
        uid: user.uid,
        role,
        phoneNumber: user.phoneNumber || phoneNumber,
        email: user.email,
        ...profileData
      });

      return {
        user,
        profile: userProfile,
        role
      };
    } catch (error) {
      console.error('Error registering user:', error);
      throw error;
    }
  }

  // Login user
  async loginUser(credentials) {
    try {
      const { phoneNumber, email, password } = credentials;
      
      let userCredential;
      if (phoneNumber && !password) {
        // Phone number login (OTP flow)
        const confirmation = await this.authService.signInWithPhoneNumber(phoneNumber);
        return { confirmation, requiresOTP: true };
      } else if (email && password) {
        // Email login
        userCredential = await this.authService.signInWithEmailAndPassword(email, password);
      } else {
        throw new Error('Invalid login credentials');
      }

      const user = userCredential.user;
      
      // Get user profile from database
      const profile = await this.databaseService.getUserProfile(user.uid);
      
      if (!profile.isActive) {
        await this.authService.signOut();
        throw new Error('Account is deactivated');
      }

      return {
        user,
        profile,
        role: profile.role
      };
    } catch (error) {
      console.error('Error logging in user:', error);
      throw error;
    }
  }

  // Get current user with profile
  async getCurrentUserProfile() {
    try {
      const user = this.authService.getCurrentUser();
      if (!user) {
        return null;
      }

      const profile = await this.databaseService.getUserProfile(user.uid);
      return {
        user,
        profile,
        role: profile.role
      };
    } catch (error) {
      console.error('Error getting current user profile:', error);
      return null;
    }
  }

  // Check if user has permission for action
  async checkPermission(requiredPermission) {
    try {
      const currentUser = await this.getCurrentUserProfile();
      if (!currentUser) {
        return false;
      }

      return hasPermission(currentUser.role, requiredPermission);
    } catch (error) {
      console.error('Error checking permission:', error);
      return false;
    }
  }

  // Get dashboard data for current user
  async getDashboardData() {
    try {
      const currentUser = await this.getCurrentUserProfile();
      if (!currentUser) {
        throw new Error('User not authenticated');
      }

      return await this.databaseService.getDashboardData(currentUser.user.uid, currentUser.role);
    } catch (error) {
      console.error('Error getting dashboard data:', error);
      throw error;
    }
  }

  // Logout user
  async logout() {
    try {
      await this.authService.signOut();
      return true;
    } catch (error) {
      console.error('Error logging out:', error);
      throw error;
    }
  }

  // Update user profile
  async updateProfile(updateData) {
    try {
      const currentUser = await this.getCurrentUserProfile();
      if (!currentUser) {
        throw new Error('User not authenticated');
      }

      // Update Firebase Auth profile if needed
      if (updateData.displayName) {
        await this.authService.updateProfile(updateData.displayName, updateData.photoURL);
      }

      // Update database profile
      await this.databaseService.updateUserProfile(currentUser.user.uid, updateData);
      
      return true;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  }

  // Admin functions
  async createTeacher(teacherData) {
    try {
      const hasPermission = await this.checkPermission('manage_teachers');
      if (!hasPermission) {
        throw new Error('Insufficient permissions');
      }

      return await this.registerUser({
        ...teacherData,
        role: USER_ROLES.TEACHER
      });
    } catch (error) {
      console.error('Error creating teacher:', error);
      throw error;
    }
  }

  async createStudent(studentData) {
    try {
      const hasPermission = await this.checkPermission('manage_students');
      if (!hasPermission) {
        throw new Error('Insufficient permissions');
      }

      return await this.registerUser({
        ...studentData,
        role: USER_ROLES.USER
      });
    } catch (error) {
      console.error('Error creating student:', error);
      throw error;
    }
  }

  // Get users by role (for admin/teacher)
  async getUsersByRole(role) {
    try {
      const currentUser = await this.getCurrentUserProfile();
      if (!currentUser) {
        throw new Error('User not authenticated');
      }

      // Check permissions
      if (currentUser.role === USER_ROLES.ADMIN) {
        // Admin can see all users
        return await this.databaseService.getUsersByRole(role);
      } else if (currentUser.role === USER_ROLES.TEACHER && role === USER_ROLES.USER) {
        // Teacher can only see their students
        return await this.databaseService.getStudentsForTeacher(currentUser.user.uid);
      } else {
        throw new Error('Insufficient permissions');
      }
    } catch (error) {
      console.error('Error getting users by role:', error);
      throw error;
    }
  }

  // Verify phone number and complete registration
  async verifyPhoneAndRegister(confirmationResult, verificationCode, userData) {
    try {
      console.log('Verifying phone and registering user...');

      // Verify the code
      const userCredential = await confirmationResult.confirm(verificationCode);
      const user = userCredential.user;

      console.log('Phone verified successfully:', user.uid);

      // Create user profile in Firestore with role-based data
      const userProfile = {
        uid: user.uid,
        phoneNumber: user.phoneNumber,
        ...userData,
        isActive: true,
        isPhoneVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Save to appropriate collection based on role
      await this.databaseService.createUserProfile(userProfile);

      console.log('User profile created successfully');
      return {
        success: true,
        user: userProfile,
      };
    } catch (error) {
      console.error('Phone verification and registration error:', error);
      if (error.code === 'auth/invalid-verification-code') {
        throw new Error('Mã OTP không chính xác');
      }
      throw error;
    }
  }

  // Verify phone number for login
  async verifyPhoneLogin(confirmationResult, verificationCode) {
    try {
      console.log('Verifying phone for login...');

      // Verify the code
      const userCredential = await confirmationResult.confirm(verificationCode);
      const user = userCredential.user;

      console.log('Phone verified successfully:', user.uid);

      // Get user profile from database
      const userProfile = await this.databaseService.getUserProfile(user.uid);
      
      if (!userProfile) {
        throw new Error('Tài khoản không tồn tại');
      }

      if (!userProfile.isActive) {
        throw new Error('Tài khoản đã bị khóa');
      }

      console.log('User logged in successfully:', userProfile);
      return {
        success: true,
        user: userProfile,
      };
    } catch (error) {
      console.error('Phone verification login error:', error);
      if (error.code === 'auth/invalid-verification-code') {
        throw new Error('Mã OTP không chính xác');
      }
      throw error;
    }
  }

  // Send phone verification
  async sendPhoneVerification(phoneNumber) {
    try {
      console.log('Sending phone verification to:', phoneNumber);
      return await this.authService.sendPhoneVerification(phoneNumber);
    } catch (error) {
      console.error('Send phone verification error:', error);
      throw error;
    }
  }

  // Login with phone number (sends OTP)
  async loginWithPhone(phoneNumber) {
    try {
      console.log('Initiating phone login for:', phoneNumber);
      
      // Check if user exists
      const userExists = await this.databaseService.checkUserExistsByPhone(phoneNumber);
      if (!userExists) {
        throw new Error('Số điện thoại chưa được đăng ký');
      }

      // Send verification code
      const result = await this.authService.sendPhoneVerification(phoneNumber);
      return result;
    } catch (error) {
      console.error('Login with phone error:', error);
      throw error;
    }
  }

  // Get current Firebase Auth user
  getCurrentUser() {
    return this.authService.getCurrentUser();
  }

  // Sign out user
  async signOut() {
    try {
      await this.authService.signOut();
      return { success: true };
    } catch (error) {
      console.error('Sign out error:', error);
      throw new Error('Không thể đăng xuất');
    }
  }
}

export default new RoleBasedAuthService();

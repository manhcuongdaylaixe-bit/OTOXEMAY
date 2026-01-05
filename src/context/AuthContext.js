import React, {createContext, useState, useEffect, useRef} from 'react';
import {AppState, Alert} from 'react-native';
import {
  getAuthToken,
  getUserData,
  getSubscriptionData,
  clearUserData,
  clearSubscriptionData,
  getFCMToken,
} from '../storage';
import {USER_ROLES} from '@utils/constants';
import AuthApiService from '../services/AuthApiService';
import {trackStudentAppOpen} from '../services/reviewService';

export const AuthContext = createContext();

export const AuthProvider = ({children}) => {
  const [authState, setAuthState] = useState({
    isLoading: true,
    isSignout: false,
    user: null,
    token: null,
    subscription: null,
    shouldResetToHome: false, // flag to reset to StudentTabs when switching from admin
  });
  
  const navigationRef = useRef(null);
  const appState = useRef(AppState.currentState);

  const setNavigationRef = (ref) => {
    navigationRef.current = ref;
  };

  // Initialize auth state on mount
  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        const token = getAuthToken();
        const user = getUserData();
        const subscription = getSubscriptionData();

        if (token && user) {
          setAuthState({
            isLoading: false,
            isSignout: false,
            user,
            token,
            subscription,
          });
          // Track app open for non-teacher users (for in-app review)
          if (user.role !== USER_ROLES.TEACHER) {
            trackStudentAppOpen();
          }
        } else {
          // No user data - guest mode, allow access to Ôn-Thi
          setAuthState({
            isLoading: false,
            isSignout: false, // false = show StudentTabs (Ôn-Thi)
            user: null,
            token: null,
            subscription: null,
          });
          // Track app open for guest users
          trackStudentAppOpen();
        }
      } catch (e) {
        console.error('Auth bootstrap error:', e);
        // On error, still allow guest access to Ôn-Thi
        setAuthState({
          isLoading: false,
          isSignout: false, // false = show StudentTabs (Ôn-Thi)
          user: null,
          token: null,
          subscription: null,
        });
      }
    };

    bootstrapAsync();
  }, []);

  // Refresh subscription when app comes to foreground
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        // App has come to foreground, refresh subscription
        refreshSubscription();
      }

      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Action methods
  const signIn = async ({user, token, subscription}) => {
    console.log('AuthContext.signIn called with:', {user, token, subscription});
    setAuthState({
      isLoading: false,
      isSignout: false,
      user,
      token,
      subscription,
    });

    // Update FCM token on backend after successful login
    try {
      const fcmToken = getFCMToken();
      if (fcmToken) {
        console.log('Updating FCM token on backend after login:', fcmToken);
        await AuthApiService.updateFcmToken(fcmToken);
      } else {
        console.log('No FCM token found locally, skipping backend update');
      }
    } catch (error) {
      console.error('Failed to update FCM token after login:', error);
      // Don't fail login if FCM update fails
    }
  };

  const signOut = () => {
    console.log('AuthContext.signOut called - session expired, redirect to login');
    // Clear storage data
    clearUserData();
    clearSubscriptionData();
    
    setAuthState({
      isLoading: false,
      isSignout: true,
      user: null,
      token: null,
      subscription: null,
    });
  };

  const logout = () => {
    console.log('AuthContext.logout called - user logout, clear user data');
    // Clear storage data
    clearUserData();
    clearSubscriptionData();
    
    // Clear user data but keep isSignout=false so we stay in StudentNavigator
    setAuthState({
      isLoading: false,
      isSignout: false,
      user: null,
      token: null,
      subscription: null,
      shouldResetToHome: true, // signal to reset to home screen
    });
  };
  
  const clearResetFlag = () => {
    setAuthState(current => ({
      ...current,
      shouldResetToHome: false,
    }));
  };

  const signUp = () => {
    setAuthState(current => ({
      ...current,
      isLoading: false,
    }));
  };

  // Refresh subscription from API (call when app opens)
  // Dùng silent mode để không show modal khi mất mạng
  const refreshSubscription = async () => {
    try {
      const token = getAuthToken();
      const user = getUserData();
      
      if (!token || !user || user.role !== USER_ROLES.TEACHER) {
        return;
      }

      // Dùng silent = true để không show network modal
      const {subscription} = await AuthApiService.getCurrentUserWithSubscription(true);
      
      // Check if subscription is expired - show alert and signOut
      if (subscription && !subscription.isActive) {
        Alert.alert(
          'Tài khoản hết hạn',
          'Gói đăng ký của bạn đã hết hạn. Vui lòng liên hệ Admin để gia hạn.',
          [{text: 'Đồng ý', onPress: () => signOut()}]
        );
        return;
      }
      
      setAuthState(current => ({
        ...current,
        subscription,
      }));
    } catch (error) {
      // Silently ignore network errors - không crash app
      // Chỉ log nếu không phải lỗi mạng
      if (error?.code !== 'NO_NETWORK' && !error?.isNetworkError) {
        console.error('Failed to refresh subscription:', error);
      }
    }
  };

  // Auth context value with action methods
  const authContext = {
    ...authState,
    signIn,
    signOut,
    logout,
    signUp,
    setNavigationRef,
    clearResetFlag,
    refreshSubscription,
  };

  return (
    <AuthContext.Provider value={authContext}>
      {children}
    </AuthContext.Provider>
  );
};

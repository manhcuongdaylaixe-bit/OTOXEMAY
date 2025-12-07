import React, {createContext, useState, useEffect, useRef} from 'react';
import {AppState} from 'react-native';
import {
  getAuthToken,
  getUserData,
  getSubscriptionData,
  clearUserData,
  clearSubscriptionData,
} from '../storage';
import {USER_ROLES} from '@utils/constants';
import AuthApiService from '../services/AuthApiService';
import SubscriptionExpiredModal from '../components/SubscriptionExpiredModal';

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
  
  const [showExpiredModal, setShowExpiredModal] = useState(false);
  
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
        } else {
          setAuthState({
            isLoading: false,
            isSignout: true,
            user: null,
            token: null,
            subscription: null,
          });
        }
      } catch (e) {
        console.error('Auth bootstrap error:', e);
        setAuthState({
          isLoading: false,
          isSignout: true,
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
  const signIn = ({user, token, subscription}) => {
    console.log('AuthContext.signIn called with:', {user, token, subscription});
    setAuthState({
      isLoading: false,
      isSignout: false,
      user,
      token,
      subscription,
    });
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
  const refreshSubscription = async () => {
    try {
      const token = getAuthToken();
      const user = getUserData();
      
      if (!token || !user || user.role !== USER_ROLES.TEACHER) {
        return;
      }

      const {subscription} = await AuthApiService.getCurrentUserWithSubscription();
      
      // Check if subscription is expired - only show modal if actually expired
      if (subscription && !subscription.isActive) {
        setShowExpiredModal(true);
        return;
      }
      
      setAuthState(current => ({
        ...current,
        subscription,
      }));
    } catch (error) {
      console.error('Failed to refresh subscription:', error);
    }
  };

  const handleExpiredModalClose = () => {
    setShowExpiredModal(false);
    signOut();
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
      <SubscriptionExpiredModal 
        visible={showExpiredModal}
        onClose={handleExpiredModalClose}
      />
    </AuthContext.Provider>
  );
};

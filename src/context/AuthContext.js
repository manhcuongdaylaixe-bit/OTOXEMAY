import React, {createContext, useState} from 'react';
import {getAuthToken, getUserData} from '../storage';
import {USER_ROLES} from '@utils/constants';

export const AuthContext = createContext();

export const AuthProvider = ({children}) => {
  const [authState, setAuthState] = useState({
    isLoading: true,
    isSignout: false,
    user: null,
    token: null,
    shouldResetToHome: false, // flag to reset to StudentTabs when switching from admin
  });
  
  const navigationRef = React.useRef(null);

  const setNavigationRef = (ref) => {
    navigationRef.current = ref;
  };

  // Initialize auth state on mount
  React.useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        const token = getAuthToken();
        const user = getUserData();

        if (token && user) {
          setAuthState({
            isLoading: false,
            isSignout: false,
            user,
            token,
          });
        } else {
          setAuthState({
            isLoading: false,
            isSignout: true,
            user: null,
            token: null,
          });
        }
      } catch (e) {
        console.error('Auth bootstrap error:', e);
        setAuthState({
          isLoading: false,
          isSignout: true,
          user: null,
          token: null,
        });
      }
    };

    bootstrapAsync();
  }, []);

  // Action methods
  const signIn = ({user, token}) => {
    console.log('AuthContext.signIn called with:', {user, token});
    setAuthState({
      isLoading: false,
      isSignout: false,
      user,
      token,
    });
  };

  const signOut = () => {
    console.log('AuthContext.signOut called - session expired, redirect to login');
    setAuthState({
      isLoading: false,
      isSignout: true,
      user: null,
      token: null,
    });
  };

  const logout = () => {
    console.log('AuthContext.logout called - user logout, clear user data');
    // Clear user data but keep isSignout=false so we stay in StudentNavigator
    setAuthState({
      isLoading: false,
      isSignout: false,
      user: null,
      token: null,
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

  // Auth context value with action methods
  const authContext = {
    ...authState,
    signIn,
    signOut,
    logout,
    signUp,
    setNavigationRef,
    clearResetFlag,
  };

  return (
    <AuthContext.Provider value={authContext}>
      {children}
    </AuthContext.Provider>
  );
};

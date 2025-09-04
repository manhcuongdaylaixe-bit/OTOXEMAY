import React, {useEffect, useState} from 'react';
import {ActivityIndicator, View} from 'react-native';
import {AuthService, PhoneAuthService} from '../firebase';
import StudentNavigator from './StudentNavigator';
import AdminNavigator from './AdminNavigator';

const MainNavigator = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    const checkAuthState = async () => {
      try {
        const currentUser = AuthService.getCurrentUser();
        
        if (currentUser) {
          // Get user profile to determine type
          const profileResult = await PhoneAuthService.checkUserProfile(currentUser.uid);
          
          if (profileResult.exists) {
            setUser(currentUser);
            setUserProfile(profileResult.profile);
          } else {
            // User exists but no profile, sign out
            await AuthService.signOut();
            setUser(null);
            setUserProfile(null);
          }
        } else {
          setUser(null);
          setUserProfile(null);
        }
      } catch (error) {
        console.error('Auth state check error:', error);
        setUser(null);
        setUserProfile(null);
      } finally {
        setIsLoading(false);
      }
    };

    // Initial check
    checkAuthState();

    // Listen for auth state changes
    const unsubscribe = AuthService.onAuthStateChanged((user) => {
      if (!user) {
        setUser(null);
        setUserProfile(null);
        setIsLoading(false);
      } else {
        checkAuthState();
      }
    });

    return unsubscribe;
  }, []);

  if (isLoading) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color="#E53E3E" />
      </View>
    );
  }

  // If authenticated, route based on user type
//   if (user && userProfile) {
//     switch (userProfile.type) {
//       case 'admin':
//         return <AdminNavigator />;
//       case 'student':
//       default:
//         return <StudentNavigator />;
//     }
//   }

  // Not authenticated - show StudentNavigator (user can access app without login)
  // Login screens will be shown when user navigates to them from Settings
  return <AdminNavigator />;
};

export default MainNavigator;

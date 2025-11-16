import React, {useEffect, useState} from 'react';
import {ActivityIndicator, View} from 'react-native';
import {AuthService, PhoneAuthService} from '../firebase';
import StudentStackNavigator from './Student/StudentStackNavigator';
import AdminStackNavigator from './Admin/AdminStackNavigator';
import {USER_TYPES} from '@utils/constants';

const MainNavigator = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);

  // useEffect(() => {
  //   const checkAuthState = async () => {
  //     try {
  //       const currentUser = AuthService.getCurrentUser();

  //       if (currentUser) {
  //         // Get user profile to determine type
  //         const profileResult = await PhoneAuthService.checkUserProfile(
  //           currentUser.uid,
  //         );

  //         if (profileResult.exists) {
  //           setUser(currentUser);
  //           setUserProfile(profileResult.userData);
  //         } else {
  //           // User exists but no profile, sign out
  //           await AuthService.signOut();
  //           setUser(null);
  //           setUserProfile(null);
  //         }
  //       } else {
  //         setUser(null);
  //         setUserProfile(null);
  //       }
  //     } catch (error) {
  //       console.error('Auth state check error:', error);
  //       setUser(null);
  //       setUserProfile(null);
  //     } finally {
  //       setIsLoading(false);
  //     }
  //   };

  //   // Initial check
  //   checkAuthState();

  //   // Listen for auth state changes
  //   const unsubscribe = AuthService.onAuthStateChanged(user => {
  //     if (!user) {
  //       setUser(null);
  //       setUserProfile(null);
  //       setIsLoading(false);
  //     } else {
  //       checkAuthState();
  //     }
  //   });

  //   return unsubscribe;
  // }, []);

  //FAKE
  // useEffect(() => {
  //   const fakeCheckAuthState = async () => {
  //     setIsLoading(true);
  //     try {
  //       // // Giả lập user admin
  //       // const fakeUser = {uid: 'admin123', email: 'admin@example.com'};
  //       // const fakeProfile = {
  //       //   type: USER_TYPES.ADMIN,
  //       //   name: 'Admin User',
  //       //   email: 'admin@example.com',
  //       // };
  //       // setUser(fakeUser);
  //       // setUserProfile(fakeProfile);
  //     } catch (error) {
  //       setUser(null);
  //       setUserProfile(null);
  //     } finally {
  //       setIsLoading(false);
  //     }
  //   };

  //   fakeCheckAuthState();
  // }, []);

  if (isLoading) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color="#E53E3E" />
      </View>
    );
  }

  // If authenticated and is admin, show AdminStack
  if (user && userProfile && userProfile.type === USER_TYPES.ADMIN) {
    return <AdminStackNavigator />;
  }

  // Default: show StudentStack (includes auth screens and student features)
  return <StudentStackNavigator />;
};

export default MainNavigator;

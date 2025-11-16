import React, {useEffect, useState} from 'react';
import {ActivityIndicator, View} from 'react-native';
import StudentStackNavigator from './Student/StudentStackNavigator';
import AdminStackNavigator from './Admin/AdminStackNavigator';
import {getAuthToken, getUserData} from '../storage';
import {USER_ROLES} from '@utils/constants';

const MainNavigator = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const checkAuth = () => {
      try {
        const token = getAuthToken();
        const userData = getUserData();

        if (token && userData) {
          setIsAuthenticated(true);
          setUserRole(userData.accountType || userData.role);
        } else {
          setIsAuthenticated(false);
          setUserRole(null);
        }
      } catch (error) {
        console.error('Auth check error:', error);
        setIsAuthenticated(false);
        setUserRole(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (isLoading) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color="#E53E3E" />
      </View>
    );
  }

  // If authenticated and is admin, show AdminStack
  if (isAuthenticated && userRole === USER_ROLES.ADMIN) {
    return <AdminStackNavigator />;
  }

  // Default: show StudentStack (includes auth screens and student features)
  return <StudentStackNavigator />;
};

export default MainNavigator;

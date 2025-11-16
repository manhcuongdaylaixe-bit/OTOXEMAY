import React, {useContext} from 'react';
import {ActivityIndicator, View} from 'react-native';
import StudentStackNavigator from './Student/StudentStackNavigator';
import AdminStackNavigator from './Admin/AdminStackNavigator';
import {AuthContext} from '../context/AuthContext';
import {USER_ROLES} from '@utils/constants';

const MainNavigator = () => {
  const authContext = useContext(AuthContext);
  const {isLoading, isSignout, user} = authContext;

  console.log('MainNavigator render:', {isLoading, isSignout, user: user?.phone});

  if (isLoading) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color="#E53E3E" />
      </View>
    );
  }

  // Nếu chưa authenticate (isSignout = true) → show StudentStack (có login/register screens)
  if (isSignout) {
    console.log('Showing StudentStack (not authenticated)');
    return <StudentStackNavigator />;
  }

  // Nếu authenticate và user role là teacher/admin → show AdminStack
  if (user && (user.role === USER_ROLES.TEACHER || user.role === USER_ROLES.ADMIN)) {
    console.log('Showing AdminStack - role:', user.role);
    return <AdminStackNavigator />;
  }

  // Default: student → show StudentStack
  console.log('Showing StudentStack (student)');
  return <StudentStackNavigator />;
};

export default MainNavigator;

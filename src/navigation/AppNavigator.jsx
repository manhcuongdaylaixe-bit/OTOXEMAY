import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import MainTabExamScreen from '@screens/Main/MainTabExamScreen';
import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';
import CoursesScreen from '../screens/Main/CoursesScreen';
import LookupScreen from '../screens/Main/LookupScreen';
import NewsScreen from '../screens/Main/NewsScreen';
import ProfileScreen from '../screens/Main/ProfileScreen';
import {COLORS} from '../utils/constants';
import ExamStackNavigator from './ExamStack/ExamStackNavigator';
import CustomTabBar from '@components/CustomTabBar';
const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  return (
    <Tab.Navigator
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      }}>
      <Tab.Screen name="course" component={CoursesScreen} />
      <Tab.Screen name="lookup" component={LookupScreen} />
      <Tab.Screen name="exam" component={ExamStackNavigator} />
      <Tab.Screen name="new" component={NewsScreen} />
      <Tab.Screen name="profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

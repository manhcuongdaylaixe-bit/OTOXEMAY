import CustomTabBar from '@components/CustomTabBar';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import React from 'react';
import CoursesScreen from '../screens/Main/CoursesScreen';
import LookupScreen from '../screens/Main/LookupScreen';
import NewsScreen from '../screens/Main/NewsScreen';
import SettingsScreen from '../screens/Main/SettingsScreen';
import ExamStackNavigator from './ExamStack/ExamStackNavigator';
const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  return (
    <Tab.Navigator
      tabBar={props => <CustomTabBar {...props} />}
      initialRouteName="exam"
      screenOptions={{
        headerShown: false,
      }}>
      <Tab.Screen name="course" component={CoursesScreen} />
      <Tab.Screen name="lookup" component={LookupScreen} />
      <Tab.Screen name="exam" component={ExamStackNavigator} />
      <Tab.Screen name="new" component={NewsScreen} />
      <Tab.Screen name="profile" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

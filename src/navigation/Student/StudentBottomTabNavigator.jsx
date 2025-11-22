import CustomTabBar from '@components/CustomTabBar';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import React from 'react';

import CoursesScreen from '@screens/Main/CoursesScreen';
import ScheduleBookScreen from '@screens/Main/ScheduleBookScreen';
import SettingsScreen from '@screens/Main/SettingsScreen';
import TrafficFineScreen from '@screens/Main/TrafficFineScreen';
import ExamStackNavigator from '../ExamStack/ExamStackNavigator';
import {TAB_NAME} from '@utils/constants';
import ScheduleScreen from '@screens/Main/ScheduleScreen';
const Tab = createBottomTabNavigator();

export default function StudentBottomTabNavigator() {
  return (
    <Tab.Navigator
      tabBar={props => <CustomTabBar {...props} />}
      initialRouteName={TAB_NAME.EXAM}
      screenOptions={{
        headerShown: false,
      }}>
      <Tab.Screen name={TAB_NAME.COURSE} component={CoursesScreen} />
      <Tab.Screen name={TAB_NAME.LOOKUP} component={TrafficFineScreen} />
      <Tab.Screen name={TAB_NAME.EXAM} component={ExamStackNavigator} />
      <Tab.Screen name={TAB_NAME.SCHEDULE} component={ScheduleScreen} />
      <Tab.Screen name={TAB_NAME.SETTING} component={SettingsScreen} />
    </Tab.Navigator>
  );
}

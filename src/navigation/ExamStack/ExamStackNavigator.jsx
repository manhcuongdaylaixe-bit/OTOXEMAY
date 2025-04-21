
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import CoursesScreen from '../../screens/Main/CoursesScreen';
import TopTabNavigator from '../TopTabNavigator';

const Tab2Stack = createStackNavigator();

function ExamStackNavigator() {
  return (
    <Tab2Stack.Navigator initialRouteName="mainExam">
      <Tab2Stack.Screen
        name="mainExam"
        component={CoursesScreen}
      />
      <Tab2Stack.Screen
        name="bienBaoTopTab"
        component={TopTabNavigator} // Component chứa Top Tabs
        options={{ title: 'Biển Báo' }} // Tiêu đề của màn hình Top Tabs
      />
    </Tab2Stack.Navigator>
  );
}

export default ExamStackNavigator;
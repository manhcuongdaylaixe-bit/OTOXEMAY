import {createNativeStackNavigator} from '@react-navigation/native-stack';
import React from 'react';
import TopTabNavigator from '../TopTabNavigator';
import MainTabExamScreen from '@screens/Main/MainTabExamScreen';
import CommonHeader from '@components/CommonHeader';
import StudyScreen from '@screens/Main/StudyScreen';

const Tab2Stack = createNativeStackNavigator();

function ExamStackNavigator() {
  return (
    <Tab2Stack.Navigator initialRouteName="MainTabExamScreen">
      <Tab2Stack.Screen
        name="MainTabExamScreen"
        component={MainTabExamScreen}
        options={{
          headerShown: false,
        }}
      />
      {/* <Tab2Stack.Screen
        name="SignTopTab"
        component={TopTabNavigator} // Component chứa Top Tabs
        options={{header: () => <CommonHeader centerContent={'Biển báo'} />}} // Tiêu đề của màn hình Top Tabs
      /> */}
    </Tab2Stack.Navigator>
  );
}

export default ExamStackNavigator;

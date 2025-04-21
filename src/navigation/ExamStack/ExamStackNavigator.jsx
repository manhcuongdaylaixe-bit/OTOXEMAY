import {createNativeStackNavigator} from '@react-navigation/native-stack';
import React from 'react';
import ExamScreen from '../../screens/Main/ExamScreen';
import TopTabNavigator from '../TopTabNavigator';

const Tab2Stack = createNativeStackNavigator();

function ExamStackNavigator() {
  return (
    <Tab2Stack.Navigator initialRouteName="mainExam">
      <Tab2Stack.Screen
        name="mainExam"
        component={ExamScreen}
        options={{headerShown: false}}
      />
      <Tab2Stack.Screen
        name="bienBaoTopTab"
        component={TopTabNavigator} // Component chứa Top Tabs
        options={{title: 'Biển Báo'}} // Tiêu đề của màn hình Top Tabs
      />
    </Tab2Stack.Navigator>
  );
}

export default ExamStackNavigator;

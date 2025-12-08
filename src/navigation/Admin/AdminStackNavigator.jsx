import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminNavigator from './AdminBottomTabNavigator';
import AdminSaHinhExam from '@screens/Admin/AdminSaHinhExam';
import TeacherManagementScreen from '@screens/Admin/TeacherManagementScreen';
import StudentListScreen from '@screens/Admin/StudentListScreen';
import PendingProfileListScreen from '@screens/Admin/PendingProfileListScreen';

const Stack = createNativeStackNavigator();

export default function AdminStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Tab chính */}
      <Stack.Screen name="AdminTabs" component={AdminNavigator} />
      {/* Các màn hình đơn lẻ */}
      <Stack.Screen name="AdminSaHinhExam" component={AdminSaHinhExam} />
      <Stack.Screen name="TeacherManagement" component={TeacherManagementScreen} />
      <Stack.Screen name="StudentList" component={StudentListScreen} />
      <Stack.Screen name="PendingProfileList" component={PendingProfileListScreen} />
    </Stack.Navigator>
  );
}

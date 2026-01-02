import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminNavigator from './AdminBottomTabNavigator';
import AdminSaHinhExam from '@screens/Admin/AdminSaHinhExam';
import TeacherListScreen from '@screens/Admin/TeacherListScreen';
import PendingTeachersScreen from '@screens/Admin/PendingTeachersScreen';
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
      <Stack.Screen name="TeacherList" component={TeacherListScreen} />
      <Stack.Screen name="PendingTeachers" component={PendingTeachersScreen} />
      <Stack.Screen name="StudentList" component={StudentListScreen} />
      <Stack.Screen name="PendingProfileList" component={PendingProfileListScreen} />
    </Stack.Navigator>
  );
}

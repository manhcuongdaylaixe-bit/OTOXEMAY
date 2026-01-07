import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminNavigator from './AdminBottomTabNavigator';
import AdminSaHinhExam from '@screens/Admin/AdminSaHinhExam';
import AdminDuongTruongExam from '@screens/Admin/AdminDuongTruongExam';
import TeacherListScreen from '@screens/Admin/TeacherListScreen';
import PendingTeachersScreen from '@screens/Admin/PendingTeachersScreen';
import StudentListScreen from '@screens/Admin/StudentListScreen';
import PendingProfileListScreen from '@screens/Admin/PendingProfileListScreen';
import AppShareScreen from '@screens/Main/AppShareScreen';
import SupportScreen from '@screens/Main/SupportScreen';
import ChangePasswordScreen from '@screens/Auth/ChangePasswordScreen';
import CommonHeader from '@components/CommonHeader';

const Stack = createNativeStackNavigator();

export default function AdminStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Tab chính */}
      <Stack.Screen name="AdminTabs" component={AdminNavigator} />
      {/* Các màn hình đơn lẻ */}
      <Stack.Screen name="AdminSaHinhExam" component={AdminSaHinhExam} />
      <Stack.Screen name="AdminDuongTruongExam" component={AdminDuongTruongExam} />
      <Stack.Screen name="TeacherList" component={TeacherListScreen} />
      <Stack.Screen name="PendingTeachers" component={PendingTeachersScreen} />
      <Stack.Screen name="StudentList" component={StudentListScreen} />
      <Stack.Screen name="PendingProfileList" component={PendingProfileListScreen} />
      <Stack.Screen name="AppShareScreen" component={AppShareScreen} />
      <Stack.Screen 
        name="SupportScreen" 
        component={SupportScreen}
        options={{
          headerShown: true,
          header: () => <CommonHeader centerContent="Liên hệ hỗ trợ" />,
        }}
      />
      <Stack.Screen name="ChangePasswordScreen" component={ChangePasswordScreen} />
    </Stack.Navigator>
  );
}

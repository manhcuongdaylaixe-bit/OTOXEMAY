import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminNavigator from './AdminBottomTabNavigator';
import AdminSaHinhExam from '@screens/Admin/AdminSaHinhExam';

const Stack = createNativeStackNavigator();

export default function AdminStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Tab chính */}
      <Stack.Screen name="AdminTabs" component={AdminNavigator} />
      {/* Các màn hình đơn lẻ */}
      <Stack.Screen name="AdminSaHinhExam" component={AdminSaHinhExam} />
    </Stack.Navigator>
  );
}

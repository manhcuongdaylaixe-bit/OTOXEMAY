import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminNavigator from './AdminBottomTabNavigator';
// Import các màn hình đơn lẻ cho admin ở đây
// import AdminDetailScreen from '@screens/Admin/AdminDetailScreen';

const Stack = createNativeStackNavigator();

export default function AdminStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Tab chính */}
      <Stack.Screen name="AdminTabs" component={AdminNavigator} />
      {/* Các màn hình đơn lẻ, ví dụ: */}
      {/* <Stack.Screen name="AdminDetail" component={AdminDetailScreen} /> */}
    </Stack.Navigator>
  );
}

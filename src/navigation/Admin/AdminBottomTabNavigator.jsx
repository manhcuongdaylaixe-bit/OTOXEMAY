import CustomTabBar from '@components/CustomTabBar';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import React from 'react';

// Admin Screens (tạm thời import từ main screens, sau này có thể tạo admin-specific screens)
import AdminHomeScreen from '@screens/Admin/AdminHomeScreen'; // Trang Chủ
import AdminRoutesScreen from '@screens/Admin/AdminRoutesScreen'; // Đường Trường  
import AdminDiagramScreen from '@screens/Admin/AdminDiagramScreen'; // Sa Hình
import AdminProfileScreen from '@screens/Admin/AdminProfileScreen'; // Cá Nhân

const Tab = createBottomTabNavigator();

// Tab names for admin
const ADMIN_TAB_NAME = {
  HOME: 'AdminHome',
  ROUTES: 'AdminRoutes', 
  DIAGRAM: 'AdminDiagram',
  PROFILE: 'AdminProfile',
};

export default function AdminBottomTabNavigator() {
  return (
    <Tab.Navigator
      tabBar={props => <CustomTabBar {...props} isAdmin={true} />}
      initialRouteName={ADMIN_TAB_NAME.HOME}
      screenOptions={{
        headerShown: false,
      }}>
      <Tab.Screen 
        name={ADMIN_TAB_NAME.HOME} 
        component={AdminHomeScreen}
        options={{
          title: 'Trang Chủ'
        }}
      />
      <Tab.Screen 
        name={ADMIN_TAB_NAME.ROUTES} 
        component={AdminRoutesScreen}
        options={{
          title: 'Đường Trường'
        }}
      />
      <Tab.Screen 
        name={ADMIN_TAB_NAME.DIAGRAM} 
        component={AdminDiagramScreen}
        options={{
          title: 'Sa Hình'
        }}
      />
      <Tab.Screen 
        name={ADMIN_TAB_NAME.PROFILE} 
        component={AdminProfileScreen}
        options={{
          title: 'Cá Nhân'
        }}
      />
    </Tab.Navigator>
  );
}

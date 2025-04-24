import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';
import CoursesScreen from '../screens/Main/CoursesScreen';
import LookupScreen from '../screens/Main/LookupScreen';
import NewsScreen from '../screens/Main/NewsScreen';
import ProfileScreen from '../screens/Main/ProfileScreen';
import {COLORS} from '../utils/constants';
import ExamStackNavigator from './ExamStack/ExamStackNavigator';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  // Hàm xác định có nên ẩn bottom tab không
  const getTabBarStyle = route => {
//     console.log('route', route)
//     const routeName = getFocusedRouteNameFromRoute(route) ?? '';
// console.log('routeName', routeName)
    // if (['ExamScreen'].includes(routeName)) {
    //   return {display: 'none'};
    // }
    return {display: 'block'};
  };
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        tabBarIcon: ({focused, color, size}) => {
          let iconName;

          switch (route.name) {
            case 'course':
              iconName = focused ? 'book' : 'book-outline';
              break;
            case 'exam':
              iconName = focused ? 'pencil' : 'pencil-outline';
              break;
            case 'lookup':
              iconName = focused ? 'search' : 'search-outline';
              break;
            case 'new':
              iconName = focused ? 'newspaper' : 'newspaper-outline';
              break;
            case 'profile':
              iconName = focused ? 'person-circle' : 'person-circle-outline';
              break;
            default:
              iconName = 'ellipse-outline'; // Icon mặc định nếu tên route không khớp
          }

          // Trả về component Icon
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary, // Màu khi active
        tabBarInactiveTintColor: 'gray', // Màu khi inactive
        headerShown: false, // Tùy chọn: ẩn header nếu muốn
        tabBarStyle: getTabBarStyle(route),
      })}>
      <Tab.Screen
        name="course"
        component={CoursesScreen}
        options={{tabBarLabel: 'Khóa học'}}
      />
      <Tab.Screen
        name="exam"
        component={ExamStackNavigator}
        options={{tabBarLabel: 'Ôn - Thi'}}
      />
      <Tab.Screen
        name="lookup"
        component={LookupScreen}
        options={{tabBarLabel: 'Tra cứu'}}
      />
      <Tab.Screen
        name="new"
        component={NewsScreen}
        options={{tabBarLabel: 'Tin tức'}}
      />
      <Tab.Screen
        name="profile"
        component={ProfileScreen}
        options={{tabBarLabel: 'Cá nhân'}}
      />
    </Tab.Navigator>
  );
}

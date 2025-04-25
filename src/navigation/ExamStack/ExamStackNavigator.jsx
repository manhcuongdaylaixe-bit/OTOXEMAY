// import {createNativeStackNavigator} from '@react-navigation/native-stack';
// import React from 'react';
// import TopTabNavigator from '../TopTabNavigator';
// import MainTabExamScreen from '@screens/Main/MainTabExamScreen';
// import ExamScreen from '@screens/Main/ExamScreen';

// const Tab2Stack = createNativeStackNavigator();

// function ExamStackNavigator() {
//   return (
//     <Tab2Stack.Navigator initialRouteName="MainTabExamScreen">
//       <Tab2Stack.Screen
//         name="MainTabExamScreen"
//         component={MainTabExamScreen}
//         options={{
//           headerShown: false
//         }}
//       />
//       <Tab2Stack.Screen
//         name="ExamScreen"
//         component={ExamScreen}
//         options={{
//           headerShown: false,
//           gestureEnabled: false, // ✅ chặn swipe back (iOS)
//           animation:'ios_from_right'
//         }}
//       />
//       <Tab2Stack.Screen
//         name="SignTopTab"
//         component={TopTabNavigator} // Component chứa Top Tabs
//         options={{title: 'Biển Báo'}} // Tiêu đề của màn hình Top Tabs
//       />
//     </Tab2Stack.Navigator>
//   );
// }

// export default ExamStackNavigator;

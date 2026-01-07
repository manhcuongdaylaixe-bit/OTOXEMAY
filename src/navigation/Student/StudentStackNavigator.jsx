import CommonHeader from '@components/CommonHeader';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import ExamScreen from '@screens/Main/ExamScreen';
import LessonScreen from '@screens/Main/LessonScreen';
import PracticeTestScreen from '@screens/Main/PracticeTestScreen';
import ResultScreen from '@screens/Main/ResultScreen';
import StudyDetail from '@screens/Main/StudyDetail';
import StudyScreen from '@screens/Main/StudyScreen';
import OnboardingScreen2 from '@screens/Onboarding/OnboardingScreen2';
import LoginScreen from '@screens/Auth/LoginScreen';
import RegisterScreen from '@screens/Auth/RegisterScreen';
import ForgotPasswordScreen from '@screens/Auth/ForgotPasswordScreen';
import ChangePasswordScreen from '@screens/Auth/ChangePasswordScreen';
import BookmarkScreen from '@screens/Main/BookmarkScreen';
import WrongScreen from '@screens/Main/WrongScreen';
import ReviewExam from '@screens/Main/ReviewExam';
import OnboardingScreen from '@screens/Onboarding/OnboardingScreen';
import StudyScreenOnboard from '@screens/Main/StudyScreenOnboard';
import ScheduleBookScreen from '@screens/Main/ScheduleBookScreen';
import HardScreen from '@screens/Main/HardScreen';
import SummaryStudyScreen from '@screens/Main/SummaryStudyScreen';
import SupportScreen from '@screens/Main/SupportScreen';
import TrafficViolationDetailScreen from '@screens/Main/TrafficViolationDetailScreen';
import TeacherProfileScreen from '@screens/Main/TeacherProfileScreen';
import AppShareScreen from '@screens/Main/AppShareScreen';
import TopTabNavigator from './TopTabNavigator';
import StudentNavigator from './StudentBottomTabNavigator';
import React from 'react';
import {Platform} from 'react-native';
import {AuthContext} from '../../context/AuthContext';

const Stack = createNativeStackNavigator();

const StudentStackNavigator = () => {
  const animationScreen =
    Platform.OS === 'ios' ? 'ios_from_right' : 'slide_from_right';

  const authContext = React.useContext(AuthContext);
  const {isSignout} = authContext;

  // Determine initial route:
  // - Default: StudentTabs (Ôn-Thi) - guest users can access without login
  // - Only when isSignout = true (after explicit signOut) → LoginScreen
  const initialRouteName = isSignout ? 'LoginScreen' : 'StudentTabs';

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        animation: animationScreen,
      }}>
      {/* Auth Group - shown first by default */}
      <Stack.Group
        screenOptions={{
          headerShown: false,
        }}>
        <Stack.Screen
          name="LoginScreen"
          component={LoginScreen}
          options={{
            animation: animationScreen,
          }}
        />
        <Stack.Screen
          name="RegisterScreen"
          component={RegisterScreen}
          options={{
            animation: animationScreen,
          }}
        />
        <Stack.Screen
          name="ForgotPasswordScreen"
          component={ForgotPasswordScreen}
          options={{
            animation: animationScreen,
          }}
        />
        <Stack.Screen
          name="ChangePasswordScreen"
          component={ChangePasswordScreen}
          options={{
            animation: animationScreen,
          }}
        />
      </Stack.Group>

      {/* Main App Group */}
      <Stack.Group
        screenOptions={{
          animation: animationScreen,
        }}>
        {/* Tab chính của Student */}
        <Stack.Screen
          options={{headerShown: false}}
          name="StudentTabs"
          component={StudentNavigator}
        />

        {/* Các màn hình đơn lẻ của Student */}
        <Stack.Screen
          name="ExamScreen"
          component={ExamScreen}
          options={{
            headerShown: false,
            gestureEnabled: false, // chặn swipe back (iOS)
            animation: animationScreen,
          }}
        />
        <Stack.Screen
          name="PracticeTestScreen"
          component={PracticeTestScreen}
          options={{
            animation: animationScreen,
            header: () => <CommonHeader centerContent={'Hướng dẫn thi'} />,
          }}
        />
        <Stack.Screen
          name="ResultScreen"
          component={ResultScreen}
          options={{
            animation: animationScreen,
            header: () => <CommonHeader centerContent={'Kết quả thi'} />,
          }}
        />
        <Stack.Screen
          name="LessonScreen"
          component={LessonScreen}
          options={{
            animation: animationScreen,
            header: () => <CommonHeader centerContent={'Video hướng dẫn'} />,
          }}
        />
        <Stack.Screen
          name="StudyScreen"
          component={StudyScreen}
          options={{
            animation: animationScreen,
            header: () => <CommonHeader centerContent={'Ôn theo chủ đề'} />,
          }}
        />
        <Stack.Screen
          name="StudyScreenOnboard"
          component={StudyScreenOnboard}
          options={{
            animation: animationScreen,
            header: () => <CommonHeader centerContent={'Ôn theo chủ đề'} />,
          }}
        />
        <Stack.Screen
          name="StudyDetail"
          component={StudyDetail}
          options={{
            animation: animationScreen,
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="ReviewExam"
          component={ReviewExam}
          options={{
            animation: animationScreen,
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="SummaryStudyScreen"
          component={SummaryStudyScreen}
          options={{
            animation: animationScreen,
            header: () => <CommonHeader centerContent={'TÓM TẮT LÝ THUYẾT'} />,
          }}
        />
        <Stack.Screen
          name="SupportScreen"
          component={SupportScreen}
          options={{
            animation: animationScreen,
            header: () => <CommonHeader centerContent={'Liên hệ hỗ trợ'} />,
          }}
        />
        <Stack.Screen
          name="BookmarkScreen"
          component={BookmarkScreen}
          options={{
            animation: animationScreen,
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="WrongScreen"
          component={WrongScreen}
          options={{
            animation: animationScreen,
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="HardScreen"
          component={HardScreen}
          options={{
            animation: animationScreen,
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="ChangeLicense"
          component={OnboardingScreen2}
          options={{
            header: () => <CommonHeader centerContent={'Đổi hạng GPLX'} />,
          }}
        />
        <Stack.Screen
          name="ChangeHE"
          component={OnboardingScreen}
          options={{
            header: () => <CommonHeader centerContent={'Đổi hệ'} />,
          }}
        />
        <Stack.Screen
          name="ScheduleBookScreen"
          component={ScheduleBookScreen}
          options={{
            header: () => <CommonHeader centerContent={'Đặt lịch học'} />,
          }}
        />
        <Stack.Screen
          name="SignTopTab"
          component={TopTabNavigator}
          options={{header: () => <CommonHeader centerContent={'Biển báo'} />}}
        />
        <Stack.Screen
          name="TrafficViolationDetailScreen"
          component={TrafficViolationDetailScreen}
          options={{
            animation: animationScreen,
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="TeacherProfileScreen"
          component={TeacherProfileScreen}
          options={{
            animation: animationScreen,
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="AppShareScreen"
          component={AppShareScreen}
          options={{
            animation: animationScreen,
            headerShown: false,
          }}
        />
      </Stack.Group>
    </Stack.Navigator>
  );
};

export default StudentStackNavigator;

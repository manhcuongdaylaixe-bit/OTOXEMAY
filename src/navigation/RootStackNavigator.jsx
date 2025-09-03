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
import OTPVerificationScreen from '@screens/Auth/OTPVerificationScreen';
import CompleteProfileScreen from '@screens/Auth/CompleteProfileScreen';
import React, {useEffect, useState} from 'react';
import {ActivityIndicator, Platform} from 'react-native';
import {hasOnboarded} from '../storage';
import MainNavigator from './MainNavigator';
import AuthStackNavigator from './AuthStackNavigator';
import OnboardingNavigator from './OnboardingNavigator';
import TopTabNavigator from './TopTabNavigator';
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

const RootStack = createNativeStackNavigator();

const RootStackNavigator = () => {
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const animationScreen =
    Platform.OS === 'ios' ? 'ios_from_right' : 'slide_from_right';

  useEffect(() => {
    const init = () => {
      const value = hasOnboarded();
      setOnboarded(value);
      setReady(true);
    };
    init();
  }, []);

  if (!ready) return <ActivityIndicator size="large" style={{flex: 1}} />;
  return (
    <RootStack.Navigator
      screenOptions={{
        animation: animationScreen,
      }}>
      {!onboarded && (
        <RootStack.Screen
          options={{headerShown: false}}
          name="Onboarding"
          component={OnboardingNavigator}
        />
      )}
      <RootStack.Screen
        options={{headerShown: false}}
        name="Main"
        component={MainNavigator}
      />
      <RootStack.Screen
        name="ExamScreen"
        component={ExamScreen}
        options={{
          headerShown: false,
          gestureEnabled: false, // chặn swipe back (iOS)
          animation: animationScreen,
        }}
      />
      <RootStack.Screen
        name="PracticeTestScreen"
        component={PracticeTestScreen}
        options={{
          animation: animationScreen,
          header: () => <CommonHeader centerContent={'Hướng dẫn thi'} />,
        }}
      />
      <RootStack.Screen
        name="ResultScreen"
        component={ResultScreen}
        options={{
          animation: animationScreen,
          header: () => <CommonHeader centerContent={'Kết quả thi'} />,
        }}
      />
      <RootStack.Screen
        name="LessonScreen"
        component={LessonScreen}
        options={{
          animation: animationScreen,
          header: () => <CommonHeader centerContent={'Video hướng dẫn'} />,
        }}
      />
      <RootStack.Screen
        name="StudyScreen"
        component={StudyScreen}
        options={{
          animation: animationScreen,
          header: () => <CommonHeader centerContent={'Ôn theo chủ đề'} />,
        }}
      />
      <RootStack.Screen
        name="StudyScreenOnboard"
        component={StudyScreenOnboard}
        options={{
          animation: animationScreen,
          header: () => <CommonHeader centerContent={'Ôn theo chủ đề'} />,
        }}
      />
      <RootStack.Screen
        name="StudyDetail"
        component={StudyDetail}
        options={{
          animation: animationScreen,
          headerShown: false,
        }}
      />
      <RootStack.Screen
        name="ReviewExam"
        component={ReviewExam}
        options={{
          animation: animationScreen,
          headerShown: false,
        }}
      />
      <RootStack.Screen
        name="SummaryStudyScreen"
        component={SummaryStudyScreen}
        options={{
          animation: animationScreen,
          header: () => <CommonHeader centerContent={'TÓM TẮT LÝ THUYẾT'} />,
        }}
      />
      <RootStack.Screen
        name="SupportScreen"
        component={SupportScreen}
        options={{
          animation: animationScreen,
          header: () => <CommonHeader centerContent={'Liên hệ hỗ trợ'} />,
        }}
      />
      <RootStack.Screen
        name="BookmarkScreen"
        component={BookmarkScreen}
        options={{
          animation: animationScreen,
          headerShown: false,
        }}
      />
      <RootStack.Screen
        name="WrongScreen"
        component={WrongScreen}
        options={{
          animation: animationScreen,
          headerShown: false,
        }}
      />
      <RootStack.Screen
        name="HardScreen"
        component={HardScreen}
        options={{
          animation: animationScreen,
          headerShown: false,
        }}
      />
      <RootStack.Screen
        name="ChangeLicense"
        component={OnboardingScreen2}
        options={{
          header: () => <CommonHeader centerContent={'Đổi hạng GPLX'} />,
        }}
      />
      <RootStack.Screen
        name="ChangeHE"
        component={OnboardingScreen}
        options={{
          header: () => <CommonHeader centerContent={'Đổi hệ'} />,
        }}
      />
      <RootStack.Screen
        name="ScheduleBookScreen"
        component={ScheduleBookScreen}
        options={{
          header: () => <CommonHeader centerContent={'Đặt lịch học'} />,
        }}
      />
      <RootStack.Screen
        name="SignTopTab"
        component={TopTabNavigator}
        options={{header: () => <CommonHeader centerContent={'Biển báo'} />}}
      />
      <RootStack.Screen name="Auth" component={AuthStackNavigator} />
      <RootStack.Screen
        name="LoginScreen"
        component={LoginScreen}
        options={{
          headerShown: false,
          animation: animationScreen,
        }}
      />
      <RootStack.Screen
        name="RegisterScreen"
        component={RegisterScreen}
        options={{
          headerShown: false,
          animation: animationScreen,
        }}
      />
      <RootStack.Screen
        name="OTPVerificationScreen"
        component={OTPVerificationScreen}
        options={{
          headerShown: false,
          animation: animationScreen,
        }}
      />
      <RootStack.Screen
        name="CompleteProfileScreen"
        component={CompleteProfileScreen}
        options={{
          headerShown: false,
          animation: animationScreen,
        }}
      />
      <RootStack.Screen
        name="TrafficViolationDetailScreen"
        component={TrafficViolationDetailScreen}
        options={{
          animation: animationScreen,
          headerShown: false,
        }}
      />
      <RootStack.Screen
        name="TeacherProfileScreen"
        component={TeacherProfileScreen}
        options={{
          animation: animationScreen,
          headerShown: false,
        }}
      />
    </RootStack.Navigator>
  );
};

export default RootStackNavigator;

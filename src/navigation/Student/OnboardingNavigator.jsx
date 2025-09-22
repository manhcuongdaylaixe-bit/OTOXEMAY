import {createNativeStackNavigator} from '@react-navigation/native-stack';
import React from 'react';
import OnboardingIntroScreen from '../../screens/Onboarding/OnboardingIntroScreen';
import OnboardingScreen from '../../screens/Onboarding/OnboardingScreen';
import OnboardingScreen2 from '../../screens/Onboarding/OnboardingScreen2';
import {Platform} from 'react-native';
import CommonHeader from '@components/CommonHeader';

const Stack = createNativeStackNavigator();

const OnboardingNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="OnboardingIntroScreen"
      screenOptions={{
        animation:
          Platform.OS === 'ios' ? 'ios_from_right' : 'slide_from_right',
      }}>
      <Stack.Screen
        name="OnboardingIntroScreen"
        component={OnboardingIntroScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="OnboardingScreen"
        component={OnboardingScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="OnboardingScreen2"
        component={OnboardingScreen2}
        options={{
          header: () => (
            <CommonHeader
              hideLeft={true}
              centerContent={'Chọn hạng GPLX'}
            />
          ),
        }}
      />
    </Stack.Navigator>
  );
};

export default OnboardingNavigator;

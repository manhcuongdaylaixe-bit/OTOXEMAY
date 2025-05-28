import {createNativeStackNavigator} from '@react-navigation/native-stack';
import React from 'react';
import OnboardingScreen from '../screens/Onboarding/OnboardingScreen';
import OnboardingScreen2 from '../screens/Onboarding/OnboardingScreen2';
import {Platform} from 'react-native';
import CommonHeader from '@components/CommonHeader';

const Stack = createNativeStackNavigator();

const OnboardingNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="OnboardingScreen"
      screenOptions={{
        animation:
          Platform.OS === 'ios' ? 'ios_from_right' : 'slide_from_right',
      }}>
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
              centerContent={'Chọn hạng bằng lái'}
            />
          ),
        }}
      />
    </Stack.Navigator>
  );
};

export default OnboardingNavigator;

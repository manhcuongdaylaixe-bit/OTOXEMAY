import {createNativeStackNavigator} from '@react-navigation/native-stack';
import React, {useEffect, useState} from 'react';
import {ActivityIndicator, Platform} from 'react-native';
import {hasOnboarded} from '../storage';
import AppNavigator from './AppNavigator';
import AuthStackNavigator from './AuthStackNavigator';
import OnboardingNavigator from './OnboardingNavigator';
import ExamScreen from '@screens/Main/ExamScreen';
import TopTabNavigator from './TopTabNavigator';

const RootStack = createNativeStackNavigator();

const RootStackNavigator = () => {
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const animationScreen = Platform.OS === 'ios' ? 'ios_from_right' : 'slide_from_right';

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
        headerShown: false,
        animation: animationScreen,
      }}>
      {!onboarded && (
        <RootStack.Screen name="Onboarding" component={OnboardingNavigator} />
      )}
      <RootStack.Screen name="Main" component={AppNavigator} />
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
        name="SignTopTab"
        component={TopTabNavigator}
        options={{title: 'Biển Báo'}}
      />
      <RootStack.Screen name="Auth" component={AuthStackNavigator} />
    </RootStack.Navigator>
  );
};

export default RootStackNavigator;

import React, {useEffect, useState, useContext} from 'react';
import {ActivityIndicator, Platform} from 'react-native';
import {hasOnboarded} from '../storage';
import MainNavigator from './MainNavigator';
import OnboardingNavigator from './Student/OnboardingNavigator';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {AuthContext} from '../context/AuthContext';

const RootStack = createNativeStackNavigator();

const RootStackNavigator = () => {
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const authContext = useContext(AuthContext);

  useEffect(() => {
    const init = () => {
      const value = hasOnboarded();
      setOnboarded(value);
      setReady(true);
    };
    init();
  }, []);

  // Wait for auth context to be initialized
  if (!ready || authContext.isLoading) {
    return <ActivityIndicator size="large" style={{flex: 1}} />;
  }
  
  return (
    <RootStack.Navigator screenOptions={{headerShown: false}}>
      {!onboarded && (
        <RootStack.Screen
          name="Onboarding"
          component={OnboardingNavigator}
        />
      )}
      <RootStack.Screen
        name="Main"
        component={MainNavigator}
      />
    </RootStack.Navigator>
  );
};

export default RootStackNavigator;

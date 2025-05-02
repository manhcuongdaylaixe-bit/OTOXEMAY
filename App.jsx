import {NavigationContainer} from '@react-navigation/native';
import React, {useEffect, useState} from 'react';
import {initializeRealm, realmPath} from './src/realm/initializeRealm';
import {RealmProvider} from '@realm/react';
import schemas from './src/realm/schema';
import {ActivityIndicator} from 'react-native';
import RootStackNavigator from './src/navigation/RootStackNavigator';
import BootSplash from 'react-native-bootsplash';
import {SafeAreaProvider} from 'react-native-safe-area-context';

export default function App() {
  const [realmReady, setRealmReady] = useState(false);
  useEffect(() => {
    try {
      const setup = async () => {
        await initializeRealm();
        setRealmReady(true);
      };
      setup();
    } catch (error) {
      console.error('Setup database gặp lỗi');
    }
  }, []);

  if (!realmReady) {
    return <ActivityIndicator size="large" style={{flex: 1}} />;
  }
  return (
    <RealmProvider path={realmPath} schemaVersion={1} schema={schemas}>
      <NavigationContainer
        onReady={() => {
          BootSplash.hide();
        }}>
        <SafeAreaProvider>
          <RootStackNavigator />
        </SafeAreaProvider>
      </NavigationContainer>
    </RealmProvider>
  );
}

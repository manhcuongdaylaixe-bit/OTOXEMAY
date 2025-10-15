import {NavigationContainer} from '@react-navigation/native';
import React, {useEffect, useState, useRef} from 'react';

import {RealmProvider} from '@realm/react';

import {ActivityIndicator, Text, View, Alert} from 'react-native';
import RootStackNavigator from './src/navigation/RootStackNavigator';
import BootSplash from 'react-native-bootsplash';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import schemas from '@myrealm/schema';
import {initializeRealm, realmPath} from '@myrealm/initializeRealmSafe';
import MigrationManager from '@myrealm/migrationManager';
import VersionManager from '@myrealm/versionManager';
import Toast, {BaseToast, ErrorToast} from 'react-native-toast-message';
import {COLORS, COLORS_EXAM} from '@utils/constants';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import {version} from './package.json';
import ToastService from '@utils/toast';
import {initializeNotifications, NavigationService, EventEngine} from './src/notifications';

// Component để tự động set topOffset dựa trên safe area
const SafeAreaToastProvider = ({children}) => {
  const insets = useSafeAreaInsets();
  
  useEffect(() => {
    // Set topOffset dựa trên safe area top của device
    const topOffset = insets.top + 10; // Thêm 10px buffer
    ToastService.setTopOffset(topOffset);
  }, [insets.top]);

  return children;
};

const toastConfig = {
  success: ({text1, text2, props}) => {
    return (
      <View
        style={{
          padding: 20,
          backgroundColor: COLORS.lightGray,
          borderColor: COLORS.mainTabExamRedBorderColor,
          borderWidth: 1,
          borderRadius: 20,
        }}>
        <Text
          style={{color: COLORS_EXAM.PASS, fontWeight: 'bold', fontSize: 16}}>
          {text1}
        </Text>
      </View>
    );
  },
  error: ({text1, text2, props}) => (
    <View
      style={{
        padding: 20,
        backgroundColor: COLORS.lightGray,
        borderColor: COLORS.mainTabExamRedBorderColor,
        borderWidth: 1,
        borderRadius: 20,
      }}>
      <Text style={{color: COLORS_EXAM.FAIL, fontWeight: 'bold', fontSize: 16}}>
        {text1}
      </Text>
    </View>
  ),
  customToast: ({text1, text2, props}) => (
    <View
      style={{
        height: 60,
        width: '90%',
        backgroundColor: props.backgroundColor || 'tomato',
        padding: 10,
        borderRadius: 5,
      }}>
      <Text style={{color: 'white', fontWeight: 'bold'}}>{text1}</Text>
      <Text style={{color: 'white'}}>{text2}</Text>
    </View>
  ),
};

export default function App() {
  const [realmReady, setRealmReady] = useState(false);
  const [migrationStatus, setMigrationStatus] = useState('Initializing...');
  const navigationRef = useRef(null);

  useEffect(() => {
    setupDatabase();
  }, []);

  useEffect(() => {
    // Initialize notifications when navigation is ready
    if (realmReady && navigationRef.current) {
      setupNotifications();
    }
  }, [realmReady]);

  const setupNotifications = async () => {
    try {
      console.log('[App] Setting up notifications...');
      
      // Set navigation reference for deep linking
      NavigationService.getInstance().setNavigationRef(navigationRef.current);
      
      // Initialize notification system
      // Default to STUDENT, update when user auth state changes
      await initializeNotifications('STUDENT');
      
      console.log('[App] ✓ Notifications initialized');
    } catch (error) {
      console.error('[App] Notification setup error:', error);
    }
  };

  const setupDatabase = async () => {
    try {
      setMigrationStatus('Checking app version...');
      
      // Kiểm tra xem app có được update không
      const isAppUpdated = await VersionManager.isAppUpdated(version);
      if (isAppUpdated) {
        console.log('📱 App has been updated');
        await VersionManager.saveAppVersion(version);
      }
      
      setMigrationStatus('Checking database...');
      
      // Kiểm tra database version
      const isDbUpdateNeeded = await VersionManager.isDbUpdateNeeded(
        MigrationManager.currentSchemaVersion
      );
      
      if (isDbUpdateNeeded) {
        setMigrationStatus('Updating database... Please wait');
        console.log('💾 Database update needed');
      }
      
      setMigrationStatus('Initializing database...');
      
      // Khởi tạo database với migration an toàn
      await initializeRealm();
      
      // Lưu database version sau khi migration thành công
      await VersionManager.saveDbVersion(MigrationManager.currentSchemaVersion);
      
      setMigrationStatus('Ready!');
      setRealmReady(true);
      
    } catch (error) {
      console.error('❌ Database setup failed:', error);
      
      // Hiển thị dialog cho người dùng
      Alert.alert(
        'Database Error',
        'Unable to initialize database. Please try restarting the app. If the problem persists, you may need to reinstall the app.',
        [
          {
            text: 'Retry',
            onPress: () => setupDatabase(),
          },
          {
            text: 'Reset App Data',
            onPress: async () => {
              try {
                // Reset version info và thử lại
                await VersionManager.resetVersionInfo();
                await setupDatabase();
              } catch (resetError) {
                console.error('Reset failed:', resetError);
              }
            },
            style: 'destructive',
          },
        ]
      );
    }
  };

  if (!realmReady) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff'}}>
        <ActivityIndicator size="large" color={COLORS.mainTabExamRed} />
        <Text style={{
          marginTop: 16, 
          textAlign: 'center',
          fontSize: 16,
          color: '#666',
          paddingHorizontal: 20
        }}>
          {migrationStatus}
        </Text>
      </View>
    );
  }
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <BottomSheetModalProvider>
        <RealmProvider 
          path={realmPath} 
          schemaVersion={MigrationManager.currentSchemaVersion} 
          schema={schemas}
          onError={(error) => {
            console.error('Realm Provider Error:', error);
            Alert.alert(
              'Database Error',
              'A database error occurred. Please restart the app.',
              [{ text: 'OK', onPress: () => setupDatabase() }]
            );
          }}
        >
          <NavigationContainer
            ref={navigationRef}
            onReady={() => {
              BootSplash.hide();
            }}>
            <SafeAreaProvider>
              <SafeAreaToastProvider>
                <RootStackNavigator />
              </SafeAreaToastProvider>
            </SafeAreaProvider>
          </NavigationContainer>
          <Toast config={toastConfig} />
        </RealmProvider>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}

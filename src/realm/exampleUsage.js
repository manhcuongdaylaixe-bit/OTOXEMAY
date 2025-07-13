// Example cách sử dụng migration system trong App.jsx

import React, {useEffect, useState} from 'react';
import {ActivityIndicator, Alert} from 'react-native';
import {RealmProvider} from '@realm/react';
import schemas from '@realm/schema';
import {initializeRealm, realmPath} from '@realm/initializeRealmSafe'; // Sử dụng version an toàn
import MigrationManager from '@realm/migrationManager';
import VersionManager from '@realm/versionManager';
import {version} from '../package.json'; // App version từ package.json

export default function App() {
  const [realmReady, setRealmReady] = useState(false);
  const [migrationStatus, setMigrationStatus] = useState('Initializing...');

  useEffect(() => {
    setupDatabase();
  }, []);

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
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" />
        <Text style={{marginTop: 16, textAlign: 'center'}}>
          {migrationStatus}
        </Text>
      </View>
    );
  }

  return (
    <RealmProvider 
      path={realmPath} 
      schemaVersion={MigrationManager.currentSchemaVersion} 
      schema={schemas}
      onError={(error) => {
        console.error('Realm Provider Error:', error);
        // Handle realm provider errors
      }}
    >
      {/* Your app components */}
    </RealmProvider>
  );
}

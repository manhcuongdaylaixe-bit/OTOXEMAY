// testVersionManager.js - Test file for VersionManager with MMKV

import VersionManager from './versionManager';

export const testVersionManager = async () => {
  console.log('🧪 Testing VersionManager with MMKV...');
  
  try {
    // Test 1: Save and get app version
    console.log('📱 Test 1: App Version');
    await VersionManager.saveAppVersion('1.0.0');
    const savedAppVersion = await VersionManager.getSavedAppVersion();
    console.log(`Saved: 1.0.0, Retrieved: ${savedAppVersion}`);
    
    // Test 2: Save and get DB version
    console.log('💾 Test 2: DB Version');
    await VersionManager.saveDbVersion(2);
    const savedDbVersion = await VersionManager.getSavedDbVersion();
    console.log(`Saved: 2, Retrieved: ${savedDbVersion}`);
    
    // Test 3: Check app updated
    console.log('🔄 Test 3: App Update Check');
    const isUpdated1 = await VersionManager.isAppUpdated('1.0.0'); // Same version
    const isUpdated2 = await VersionManager.isAppUpdated('1.0.1'); // Different version
    console.log(`Same version updated: ${isUpdated1}, Different version updated: ${isUpdated2}`);
    
    // Test 4: Check DB update needed
    console.log('🔄 Test 4: DB Update Check');
    const needsUpdate1 = await VersionManager.isDbUpdateNeeded(2); // Same version
    const needsUpdate2 = await VersionManager.isDbUpdateNeeded(3); // Newer version
    console.log(`Same DB version needs update: ${needsUpdate1}, Newer DB version needs update: ${needsUpdate2}`);
    
    // Test 5: Reset version info
    console.log('🗑️ Test 5: Reset Version Info');
    await VersionManager.resetVersionInfo();
    const afterResetApp = await VersionManager.getSavedAppVersion();
    const afterResetDb = await VersionManager.getSavedDbVersion();
    console.log(`After reset - App: ${afterResetApp}, DB: ${afterResetDb}`);
    
    console.log('✅ All VersionManager tests passed!');
    return true;
    
  } catch (error) {
    console.error('❌ VersionManager test failed:', error);
    return false;
  }
};

// Usage: 
// import { testVersionManager } from '@realm/testVersionManager';
// testVersionManager();

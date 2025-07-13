// versionManager.js
import { storage, APP_VERSION_KEY, DB_VERSION_KEY } from '@storage/index';

export class VersionManager {
  
  /**
   * Lưu version hiện tại của app
   */
  static async saveAppVersion(version) {
    try {
      storage.set(APP_VERSION_KEY, version);
      console.log(`📱 Saved app version: ${version}`);
    } catch (error) {
      console.error('Error saving app version:', error);
    }
  }
  
  /**
   * Lấy version đã lưu của app
   */
  static async getSavedAppVersion() {
    try {
      return storage.getString(APP_VERSION_KEY) || null;
    } catch (error) {
      console.error('Error getting app version:', error);
      return null;
    }
  }
  
  /**
   * Lưu database version
   */
  static async saveDbVersion(version) {
    try {
      storage.set(DB_VERSION_KEY, version);
      console.log(`💾 Saved DB version: ${version}`);
    } catch (error) {
      console.error('Error saving DB version:', error);
    }
  }
  
  /**
   * Lấy database version đã lưu
   */
  static async getSavedDbVersion() {
    try {
      return storage.getNumber(DB_VERSION_KEY) || 0;
    } catch (error) {
      console.error('Error getting DB version:', error);
      return 0;
    }
  }
  
  /**
   * Kiểm tra xem app có được update không
   */
  static async isAppUpdated(currentVersion) {
    try {
      const savedVersion = await VersionManager.getSavedAppVersion();
      return savedVersion !== currentVersion;
    } catch (error) {
      console.error('Error checking app update:', error);
      return true; // Assume updated if error
    }
  }
  
  /**
   * Kiểm tra xem database có cần update không
   */
  static async isDbUpdateNeeded(currentDbVersion) {
    try {
      const savedDbVersion = await VersionManager.getSavedDbVersion();
      return savedDbVersion < currentDbVersion;
    } catch (error) {
      console.error('Error checking DB update:', error);
      return true; // Assume update needed if error
    }
  }
  
  /**
   * Reset tất cả version info (dùng khi reset app)
   */
  static async resetVersionInfo() {
    try {
      storage.delete(APP_VERSION_KEY);
      storage.delete(DB_VERSION_KEY);
      console.log('🗑️ Reset version info');
    } catch (error) {
      console.error('Error resetting version info:', error);
    }
  }
}

export default VersionManager;

import MigrationManager from './migrationManager';

export const realmPath = MigrationManager.realmPath;

export const initializeRealm = async () => {
  try {
    console.log('🚀 Starting Realm initialization process...');
    // <--- CẢI TIẾN: Giao toàn bộ trách nhiệm cho MigrationManager
    await MigrationManager.initialize();
    console.log('🎉 Realm is ready to use!');
  } catch (error) {
    console.error('❌ A fatal error occurred during Realm initialization. The app might be unstable.', error);
    // Có thể hiển thị một thông báo lỗi cho người dùng ở đây
  }
};
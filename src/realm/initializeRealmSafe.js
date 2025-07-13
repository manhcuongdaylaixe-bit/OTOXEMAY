import RNFS from 'react-native-fs';
import Realm from 'realm';
import MigrationManager from './migrationManager';

const realmFileName = 'data.realm';
export const realmPath = `${RNFS.DocumentDirectoryPath}/${realmFileName}`;

//RNFS.DocumentDirectoryPath:  Thư mục riêng của app, dùng để lưu file người dùng hoặc dữ liệu cục bộ. Dữ liệu ở đây không bị xóa khi đóng app.
//RNFS.MainBundlePath (iOS only): Thư mục chứa resource mặc định của app trên iOS (như file .realm, ảnh, v.v). Chỉ đọc.
//RNFS.TemporaryDirectoryPath: Thư mục tạm, hệ thống có thể xóa bất kỳ lúc nào. Không nên dùng để lưu dữ liệu quan trọng.

export const initializeRealm = async () => {
  const folderPath = RNFS.DocumentDirectoryPath;
  
  try {
    console.log('🚀 Initializing Realm database...');
    
    // Debug: List contents of directory
    const items = await RNFS.readDir(folderPath);
    console.log('📁 Contents of', folderPath);
    items.forEach(item => {
      console.log(`  - ${item.name}  (${item.isFile() ? 'file' : 'dir'})`);
    });
    
    // Kiểm tra xem có cần migration không
    const needsMigration = await MigrationManager.needsMigration(realmPath);
    
    if (needsMigration) {
      console.log('🔄 Database migration needed');
      await MigrationManager.performSafeMigration(realmPath);
    } else {
      console.log('✅ Database is up to date');
    }
    
    // Nếu database không tồn tại, copy từ bundle
    const dbExists = await RNFS.exists(realmPath);
    if (!dbExists) {
      console.log('📦 Copying bundled realm files...');
      Realm.copyBundledRealmFiles();
      console.log('✅ Copying completed');
      
      // Sau khi copy, thực hiện migration nếu cần
      await MigrationManager.performSafeMigration(realmPath);
    }
    
    console.log('🎉 Realm initialization completed successfully');
    
  } catch (error) {
    console.error('❌ Error during Realm initialization:', error);
    
    // Thử khôi phục từ backup hoặc tạo database mới
    await handleInitializationError(error);
  }
};

/**
 * Xử lý lỗi trong quá trình khởi tạo
 */
const handleInitializationError = async (error) => {
  try {
    console.log('🔧 Attempting to recover from initialization error...');
    
    // Thử restore từ backup
    const restored = await MigrationManager.restoreFromBackup(realmPath);
    
    if (restored) {
      console.log('✅ Successfully restored from backup');
      return;
    }
    
    // Nếu không restore được, tạo database mới
    console.log('🆕 Creating fresh database...');
    
    // Xóa file database bị lỗi
    if (await RNFS.exists(realmPath)) {
      await RNFS.unlink(realmPath);
    }
    
    // Copy lại từ bundle hoặc tạo mới
    try {
      Realm.copyBundledRealmFiles();
      console.log('📦 Bundled files copied');
    } catch (copyError) {
      console.log('📝 No bundled files, creating empty database');
    }
    
    // Tạo database mới với schema hiện tại
    await MigrationManager.createNewDatabase(realmPath);
    
    console.log('✅ Fresh database created successfully');
    
  } catch (recoveryError) {
    console.error('❌ Failed to recover from initialization error:', recoveryError);
    throw new Error('Unable to initialize or recover database. Please reinstall the app.');
  }
};

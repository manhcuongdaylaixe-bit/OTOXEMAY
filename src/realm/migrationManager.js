import RNFS from 'react-native-fs';
import Realm from 'realm';
import schemas from './schema';

const realmFileName = 'data.realm';
const BACKUP_SUFFIX = '_backup';

export class MigrationManager {
  static realmPath = `${RNFS.DocumentDirectoryPath}/${realmFileName}`;
  static currentSchemaVersion = 1; // Tăng lên khi có thay đổi schema

  // <--- CẢI TIẾN: Hàm initialize duy nhất, là điểm bắt đầu cho mọi thứ
  static async initialize() {
    const dbExists = await RNFS.exists(this.realmPath);

    if (!dbExists) {
      console.log('📝 Database does not exist. Creating a new one...');
      Realm.copyBundledRealmFiles();
      console.log('Coping compeleted');
      return;
    }

    try {
      // <--- CẢI TIẾN: Dùng Realm.schemaVersion() để hiệu quả hơn
      const onDiskVersion = await Realm.schemaVersion(this.realmPath);

      if (onDiskVersion < this.currentSchemaVersion) {
        console.log(
          `🔄 Database version mismatch. Found: ${onDiskVersion}, Required: ${this.currentSchemaVersion}. Starting migration...`,
        );
        await this.performMigration(onDiskVersion);
      } else if (onDiskVersion > this.currentSchemaVersion) {
        console.error(
          `❌ Downgrade detected! On-disk version (${onDiskVersion}) is newer than app version (${this.currentSchemaVersion}).`,
        );
        throw new Error('Database downgrade is not supported.');
      } else {
        console.log('✅ Database is up to date.');
      }
    } catch (error) {
      console.error(
        '❌ Failed to check schema version or an error occurred. Attempting recovery...',
        error,
      );
      await this._handleCriticalError(error);
    }
  }

  static async performMigration(fromVersion) {
    const backupPath = `${this.realmPath}${BACKUP_SUFFIX}`;
    let realm;

    try {
      await this.createBackup();

      realm = new Realm({
        path: this.realmPath,
        schema: schemas,
        schemaVersion: this.currentSchemaVersion,
        migration: (oldRealm, newRealm) => {
          console.log(
            `🔄 Migrating from version ${oldRealm.schemaVersion} to ${newRealm.schemaVersion}`,
          );
          for (
            let v = oldRealm.schemaVersion + 1;
            v <= newRealm.schemaVersion;
            v++
          ) {
            if (this.migrationFunctions[v]) {
              console.log(`📝 Applying migration for version ${v}`);
              this.migrationFunctions[v](oldRealm, newRealm);
            }
          }
        },
      });

      console.log('🎉 Database opened successfully after migration.');
      // <--- CẢI TIẾN: Kích hoạt kiểm tra toàn vẹn dữ liệu
      // await this.testDatabaseIntegrity(realm);

      await RNFS.unlink(backupPath);
      console.log('🗑️ Backup file cleaned up.');
    } catch (error) {
      console.error('❌ Migration failed:', error);
      console.log('🔧 Attempting to restore from backup...');
      const restored = await this.restoreFromBackup();
      if (!restored) {
        console.error('❌ Failed to restore from backup. Critical error.');
      }
      throw error; // Ném lỗi ra ngoài để tầng trên xử lý
    } finally {
      if (realm && !realm.isClosed) {
        realm.close();
      }
    }
  }

  // <--- CẢI TIẾN: Gom logic xử lý lỗi nghiêm trọng vào đây
  static async _handleCriticalError(error) {
    console.log('🔧 Attempting to recover from critical error...');
    const restored = await this.restoreFromBackup();
    if (restored) {
      console.log(
        '✅ Successfully restored from backup. Please restart the app.',
      );
      return;
    }

    console.log(
      '🆕 Could not restore from backup. Creating a fresh database...',
    );
    if (await RNFS.exists(this.realmPath)) {
      await RNFS.unlink(this.realmPath);
    }
    await this.createNewDatabase();
    console.log('✅ Fresh database created. All previous data is lost.');
  }

  // --- Các hàm tiện ích khác (đã được tối ưu hóa một chút) ---

  static async createBackup() {
    const backupPath = `${this.realmPath}${BACKUP_SUFFIX}`;
    try {
      if (await RNFS.exists(backupPath)) {
        await RNFS.unlink(backupPath);
      }
      await RNFS.copyFile(this.realmPath, backupPath);
      console.log('✅ Database backup created successfully');
    } catch (error) {
      console.error('❌ Failed to create backup:', error);
      throw error;
    }
  }

  static async restoreFromBackup() {
    const backupPath = `${this.realmPath}${BACKUP_SUFFIX}`;
    try {
      if (await RNFS.exists(backupPath)) {
        if (await RNFS.exists(this.realmPath)) {
          await RNFS.unlink(this.realmPath); // Xóa file lỗi trước khi copy
        }
        await RNFS.copyFile(backupPath, this.realmPath);
        console.log('✅ Database restored from backup');
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ Failed to restore from backup:', error);
      return false;
    }
  }

  // Giữ nguyên migrationFunctions và testDatabaseIntegrity
  static migrationFunctions = {
    /* ... */
  };
}

export default MigrationManager;

import RNFS from 'react-native-fs';
import Realm from 'realm';
import schemas from './schema';
import * as migrationFunctions from './migrations';

const realmFileName = 'data.realm';
const BACKUP_SUFFIX = '_backup';

export const realmPath = `${RNFS.DocumentDirectoryPath}/${realmFileName}`;

export class MigrationManager {
  // Tăng lên khi có thay đổi schema
  static currentSchemaVersion = 1;

  static async initialize() {
    const dbExists = await RNFS.exists(realmPath);

    if (!dbExists) {
      console.log('📦 Database does not exist. Copying bundled database...');
      Realm.copyBundledRealmFiles();
      console.log('✅ Database copied successfully');
      return;
    }

    try {
      const onDiskVersion = await Realm.schemaVersion(realmPath);
      console.log('onDiskVersion :>> ', onDiskVersion);

      if (onDiskVersion > this.currentSchemaVersion) {
        throw new Error(
          `Database downgrade not supported (disk: v${onDiskVersion}, app: v${this.currentSchemaVersion})`,
        );
      }

      if (onDiskVersion < this.currentSchemaVersion) {
        console.log(
          `🔄 Migration needed: v${onDiskVersion} → v${this.currentSchemaVersion}`,
        );
        await this.performMigration(onDiskVersion);
      } else {
        console.log(`✅ Database up to date (v${onDiskVersion})`);
      }
    } catch (error) {
      console.error('❌ Database initialization failed:', error);
      await this._handleCriticalError(error);
    }
  }

  static async performMigration(fromVersion) {
    const backupPath = `${realmPath}${BACKUP_SUFFIX}`;
    let realm = null;

    try {
      await this.createBackup();

      // Chỉ mở 1 Realm với schema mới và dùng onMigration
      realm = new Realm({
        path: realmPath,
        schema: schemas,
        schemaVersion: this.currentSchemaVersion,
        onMigration: (oldRealm, newRealm) => {
          const oldVersion = oldRealm.schemaVersion;
          console.log(
            `🔄 Running migration: v${oldVersion} → v${this.currentSchemaVersion}`,
          );

          for (let v = oldVersion + 1; v <= this.currentSchemaVersion; v++) {
            const migrationFn = migrationFunctions[`v${v}`];
            if (migrationFn) {
              console.log(`  📝 Applying migration v${v}`);
              // Có thể truyền thêm v nếu cần: migrationFn(oldRealm, newRealm, v);
              migrationFn(oldRealm, newRealm);
            } else {
              console.log(`  ⏭️  No migration function for v${v}`);
            }
          }
        },
      });

      console.log('✅ Migration completed successfully');

      if (await RNFS.exists(backupPath)) {
        await RNFS.unlink(backupPath);
        console.log('🗑️ Backup cleaned up');
      }
    } catch (error) {
      console.error('❌ Migration failed:', error);
      const restored = await this.restoreFromBackup();
      if (!restored) {
        console.error('❌ Backup restore failed');
      }
      throw error;
    } finally {
      if (realm && !realm.isClosed) {
        realm.close();
      }
    }
  }

  static async _handleCriticalError(error) {
    console.log('🔧 Attempting recovery...');
    const restored = await this.restoreFromBackup();
    if (restored) {
      console.log('✅ Restored from backup');
      return;
    }

    console.log('🆕 Creating fresh database...');
    if (await RNFS.exists(realmPath)) {
      await RNFS.unlink(realmPath);
    }
    Realm.copyBundledRealmFiles();
    console.log('⚠️ Fresh database created. Previous data lost.');
  }

  static async createBackup() {
    const backupPath = `${realmPath}${BACKUP_SUFFIX}`;
    try {
      if (await RNFS.exists(backupPath)) {
        await RNFS.unlink(backupPath);
      }
      await RNFS.copyFile(realmPath, backupPath);
      console.log('💾 Backup created');
    } catch (error) {
      console.error('❌ Backup failed:', error);
      throw error;
    }
  }

  static async restoreFromBackup() {
    const backupPath = `${realmPath}${BACKUP_SUFFIX}`;
    try {
      if (await RNFS.exists(backupPath)) {
        if (await RNFS.exists(realmPath)) {
          await RNFS.unlink(realmPath);
        }
        await RNFS.copyFile(backupPath, realmPath);
        console.log('♻️ Restored from backup');
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ Restore failed:', error);
      return false;
    }
  }
}

export default MigrationManager;

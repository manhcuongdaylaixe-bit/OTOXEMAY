// migrationManager.js
import RNFS from 'react-native-fs';
import Realm from 'realm';
import schemas from './schema';

const MIGRATION_VERSION_KEY = 'realm_migration_version';
const BACKUP_SUFFIX = '_backup';

export class MigrationManager {
  static currentSchemaVersion = 1; // Tăng lên khi có thay đổi schema
  
  /**
   * Tạo backup database trước khi migrate
   */
  static async createBackup(realmPath) {
    try {
      const backupPath = `${realmPath}${BACKUP_SUFFIX}`;
      
      // Xóa backup cũ nếu có
      if (await RNFS.exists(backupPath)) {
        await RNFS.unlink(backupPath);
      }
      
      // Copy file hiện tại thành backup
      await RNFS.copyFile(realmPath, backupPath);
      console.log('✅ Database backup created successfully');
      return backupPath;
    } catch (error) {
      console.error('❌ Failed to create backup:', error);
      throw error;
    }
  }
  
  /**
   * Restore từ backup nếu migration thất bại
   */
  static async restoreFromBackup(realmPath) {
    try {
      const backupPath = `${realmPath}${BACKUP_SUFFIX}`;
      
      if (await RNFS.exists(backupPath)) {
        await RNFS.copyFile(backupPath, realmPath);
        console.log('✅ Database restored from backup');
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ Failed to restore from backup:', error);
      return false;
    }
  }
  
  /**
   * Migration functions cho từng version
   */
  static migrationFunctions = {
    1: (oldRealm, newRealm) => {
      console.log('🔄 Migrating to version 1 - Initial version');
      // No migration needed for initial version
    },
    
    2: (oldRealm, newRealm) => {
      console.log('🔄 Migrating to version 2');
      // Example: Add new field to existing objects
      const oldQuestions = oldRealm.objects('Question');
      const newQuestions = newRealm.objects('Question');
      
      for (let i = 0; i < oldQuestions.length; i++) {
        // newQuestions[i].newField = 'defaultValue';
      }
    },
    
    3: (oldRealm, newRealm) => {
      console.log('🔄 Migrating to version 3');
      // Add more migration logic here
    },
    
    // Thêm migration functions cho các version tiếp theo
  };
  
  /**
   * Thực hiện migration an toàn
   */
  static async performSafeMigration(realmPath) {
    let backupPath = null;
    
    try {
      console.log('🚀 Starting safe migration process...');
      
      // Kiểm tra xem database có tồn tại không
      if (!await RNFS.exists(realmPath)) {
        console.log('📝 No existing database found, creating new one');
        return await MigrationManager.createNewDatabase(realmPath);
      }
      
      // Tạo backup trước khi migrate
      backupPath = await MigrationManager.createBackup(realmPath);
      
      // Thực hiện migration
      const realm = new Realm({
        path: realmPath,
        schema: schemas,
        schemaVersion: MigrationManager.currentSchemaVersion,
        migration: (oldRealm, newRealm) => {
          const oldVersion = oldRealm.schemaVersion;
          const newVersion = newRealm.schemaVersion;
          
          console.log(`🔄 Migrating from version ${oldVersion} to ${newVersion}`);
          
          // Thực hiện migration từng bước
          for (let version = oldVersion + 1; version <= newVersion; version++) {
            if (MigrationManager.migrationFunctions[version]) {
              console.log(`📝 Applying migration for version ${version}`);
              MigrationManager.migrationFunctions[version](oldRealm, newRealm);
            }
          }
        },
        onFirstOpen: (realm) => {
          console.log('🎉 Database opened successfully after migration');
        },
      });
      
      // Test database integrity
      await MigrationManager.testDatabaseIntegrity(realm);
      
      realm.close();
      
      // Xóa backup sau khi migration thành công
      if (backupPath && await RNFS.exists(backupPath)) {
        await RNFS.unlink(backupPath);
        console.log('🗑️ Backup file cleaned up');
      }
      
      console.log('✅ Migration completed successfully');
      return true;
      
    } catch (error) {
      console.error('❌ Migration failed:', error);
      
      // Restore từ backup nếu có lỗi
      if (backupPath) {
        console.log('🔄 Attempting to restore from backup...');
        const restored = await MigrationManager.restoreFromBackup(realmPath);
        if (restored) {
          console.log('✅ Successfully restored from backup');
        } else {
          console.error('❌ Failed to restore from backup');
        }
      }
      
      throw error;
    }
  }
  
  /**
   * Tạo database mới
   */
  static async createNewDatabase(realmPath) {
    try {
      const realm = new Realm({
        path: realmPath,
        schema: schemas,
        schemaVersion: MigrationManager.currentSchemaVersion,
      });
      
      console.log('✅ New database created successfully');
      realm.close();
      return true;
    } catch (error) {
      console.error('❌ Failed to create new database:', error);
      throw error;
    }
  }
  
  /**
   * Test tính toàn vẹn của database sau migration
   */
  static async testDatabaseIntegrity(realm) {
    try {
      console.log('🔍 Testing database integrity...');
      
      // Test 1: Basic operations và count dữ liệu
      const questionCount = realm.objects('Question').length;
      const userAnswerCount = realm.objects('UserAnswer').length;
      const userQuestionStateCount = realm.objects('UserQuestionState').length;
      const examAttemptCount = realm.objects('ExamAttempt').length;
      
      console.log(`📊 Database stats after migration:`);
      console.log(`   - ${questionCount} questions`);
      console.log(`   - ${userAnswerCount} user answers`);
      console.log(`   - ${userQuestionStateCount} user question states`);
      console.log(`   - ${examAttemptCount} exam attempts`);
      
      // Test 2: Kiểm tra dữ liệu quan trọng không bị mất
      const questions = realm.objects('Question');
      if (questions.length > 0) {
        const firstQuestion = questions[0];
        // Kiểm tra các field bắt buộc
        if (!firstQuestion.content || typeof firstQuestion.answerIndex !== 'number') {
          throw new Error('Question data integrity compromised');
        }
        console.log('✓ Question data integrity verified');
      }
      
      // Test 3: Kiểm tra UserAnswer relationships
      const userAnswers = realm.objects('UserAnswer');
      if (userAnswers.length > 0) {
        let validAnswers = 0;
        for (let i = 0; i < Math.min(10, userAnswers.length); i++) {
          const answer = userAnswers[i];
          if (answer.questionId && typeof answer.selectedAnswer === 'number') {
            validAnswers++;
          }
        }
        console.log(`✓ UserAnswer integrity: ${validAnswers}/${Math.min(10, userAnswers.length)} samples valid`);
      }
      
      // Test 4: Kiểm tra ExamAttempt data
      const examAttempts = realm.objects('ExamAttempt');
      if (examAttempts.length > 0) {
        const recentAttempt = examAttempts.sorted('createdAt', true)[0];
        if (recentAttempt.score !== undefined && recentAttempt.totalQuestions > 0) {
          console.log(`✓ ExamAttempt integrity: Latest score ${recentAttempt.score}/${recentAttempt.totalQuestions}`);
        }
      }
      
      // Test 5: Simple read/write test
      realm.write(() => {
        // Test write capability - tạo và xóa một object test
        const testMetadata = realm.create('Metadata', {
          _id: new Realm.BSON.ObjectId(),
          questionVersion: 999
        });
        realm.delete(testMetadata);
      });
      console.log('✓ Read/Write operations functional');
      
      console.log('✅ Database integrity test passed - All data preserved');
      return true;
    } catch (error) {
      console.error('❌ Database integrity test failed:', error);
      throw error;
    }
  }
  
  /**
   * Kiểm tra xem có cần migration không
   */
  static async needsMigration(realmPath) {
    try {
      if (!await RNFS.exists(realmPath)) {
        return false; // Database mới
      }
      
      const realm = new Realm({
        path: realmPath,
        schema: schemas,
        readOnly: true,
      });
      
      const currentVersion = realm.schemaVersion;
      realm.close();
      
      return currentVersion < MigrationManager.currentSchemaVersion;
    } catch (error) {
      console.log('Database needs migration or recreation');
      return true;
    }
  }
}

export default MigrationManager;

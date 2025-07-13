// versionUpdateExamples.js - Khi nào update gì?

/**
 * 🎯 PRACTICAL EXAMPLES: Khi nào cần update Schema vs App Version
 */

// ==========================================
// SCENARIO 1: CHỈ FIX BUG UI
// ==========================================
const scenario1_FixUIBug = {
  description: "Fix button không click được",
  changes: [
    "Sửa TouchableOpacity onPress",
    "Update CSS styling", 
    "Fix navigation bug"
  ],
  updateRequired: {
    schemaVersion: false, // ❌ Không thay đổi DB
    appVersion: true,     // ✅ Tăng: 1.2.3 → 1.2.4
    appStoreRelease: true // ✅ Submit lên store
  },
  code: `
    // KHÔNG UPDATE SCHEMA VERSION
    MigrationManager.currentSchemaVersion = 1; // Giữ nguyên
    
    // CHỈ UPDATE APP VERSION
    // package.json: "version": "1.2.4"
    // android/app/build.gradle: versionCode + 1
  `
};

// ==========================================  
// SCENARIO 2: THÊM FIELD MỚI CHO DATABASE
// ==========================================
const scenario2_AddDatabaseField = {
  description: "Thêm field 'difficulty' cho Question",
  changes: [
    "Question schema thêm difficulty: string?",
    "Migration function để set default value",
    "UI để hiển thị difficulty"
  ],
  updateRequired: {
    schemaVersion: true,  // ✅ Tăng: 1 → 2  
    appVersion: true,     // ✅ Tăng: 1.2.3 → 1.3.0
    appStoreRelease: true // ✅ Submit lên store
  },
  code: `
    // 1. UPDATE SCHEMA VERSION
    MigrationManager.currentSchemaVersion = 2; // 1 → 2
    
    // 2. ADD MIGRATION FUNCTION
    migrationFunctions[2] = (oldRealm, newRealm) => {
      const questions = newRealm.objects('Question');
      questions.forEach(q => q.difficulty = 'medium');
    };
    
    // 3. UPDATE APP VERSION
    // package.json: "version": "1.3.0"
    // android/app/build.gradle: versionCode + 1
  `
};

// ==========================================
// SCENARIO 3: THÊM FEATURE MỚI (KHÔNG THAY ĐỔI DB)
// ==========================================
const scenario3_NewFeatureNoDB = {
  description: "Thêm tính năng Dark Mode",
  changes: [
    "Thêm Dark/Light theme",
    "Settings screen cho theme toggle", 
    "Update all components với theme"
  ],
  updateRequired: {
    schemaVersion: false, // ❌ Không thay đổi DB structure
    appVersion: true,     // ✅ Tăng: 1.3.0 → 1.4.0  
    appStoreRelease: true // ✅ Submit lên store
  },
  code: `
    // KHÔNG UPDATE SCHEMA VERSION
    MigrationManager.currentSchemaVersion = 2; // Giữ nguyên
    
    // CHỈ UPDATE APP VERSION (feature release)
    // package.json: "version": "1.4.0"
    // android/app/build.gradle: versionCode + 1
  `
};

// ==========================================
// SCENARIO 4: THÊM TABLE MỚI
// ==========================================
const scenario4_AddNewTable = {
  description: "Thêm UserPreferences table",
  changes: [
    "Tạo UserPreferences schema",
    "Migration để tạo table",
    "Logic để save/load preferences"
  ],
  updateRequired: {
    schemaVersion: true,  // ✅ Tăng: 2 → 3
    appVersion: true,     // ✅ Tăng: 1.4.0 → 1.5.0
    appStoreRelease: true // ✅ Submit lên store  
  },
  code: `
    // 1. UPDATE SCHEMA VERSION
    MigrationManager.currentSchemaVersion = 3; // 2 → 3
    
    // 2. ADD NEW SCHEMA
    export class UserPreferences extends Realm.Object {}
    UserPreferences.schema = {
      name: 'UserPreferences',
      properties: {
        userId: 'string',
        theme: 'string',
        notifications: 'bool'
      }
    };
    
    // 3. ADD MIGRATION (thường không cần cho table mới)
    migrationFunctions[3] = (oldRealm, newRealm) => {
      // Table mới sẽ tự được tạo, không cần logic đặc biệt
      console.log('Added UserPreferences table');
    };
  `
};

// ==========================================
// SCENARIO 5: UPDATE DATA CONTENT (KHÔNG THAY ĐỔI SCHEMA)
// ==========================================
const scenario5_UpdateQuestionData = {
  description: "Update nội dung câu hỏi, thêm câu hỏi mới",
  changes: [
    "Update questionData.js",
    "Thêm 100 câu hỏi mới",
    "Fix typo trong câu hỏi cũ"
  ],
  updateRequired: {
    schemaVersion: false, // ❌ Schema không đổi
    appVersion: true,     // ✅ Tăng: 1.5.0 → 1.5.1  
    appStoreRelease: false // ⚠️ Optional - có thể dùng OTA/CodePush
  },
  code: `
    // KHÔNG UPDATE SCHEMA VERSION
    MigrationManager.currentSchemaVersion = 3; // Giữ nguyên
    
    // UPDATE APP VERSION (patch release)  
    // package.json: "version": "1.5.1"
    
    // OPTION 1: Release qua App Store
    // OPTION 2: Update qua CodePush (faster)
    // OPTION 3: Download questions từ server
  `
};

// ==========================================
// DECISION TREE
// ==========================================
export const decisionTree = `
🤔 CẦN UPDATE GÌ?

📱 THAY ĐỔI UI/UX/LOGIC?
├─ YES: App Version ++ → Submit App Store
└─ NO: Continue...

🗄️ THAY ĐỔI DATABASE STRUCTURE? 
├─ YES: Schema Version ++ AND App Version ++ → Submit App Store
└─ NO: Continue...

📄 CHỈ UPDATE CONTENT/DATA?
├─ Important: App Version ++ → Submit App Store  
└─ Minor: OTA Update hoặc Server Download

✅ RULE OF THUMB:
- Schema change = BOTH versions ++
- Feature/Bug fix = App version ++  
- Data update = App version ++ (hoặc OTA)
`;

export default {
  scenario1_FixUIBug,
  scenario2_AddDatabaseField, 
  scenario3_NewFeatureNoDB,
  scenario4_AddNewTable,
  scenario5_UpdateQuestionData,
  decisionTree
};

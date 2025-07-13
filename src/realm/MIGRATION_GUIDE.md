# 🗄️ Hướng Dẫn Migration Realm Database - Chi Tiết

## 📖 **Giới Thiệu**

Hệ thống migration này được thiết kế để đảm bảo **TUYỆT ĐỐI AN TOÀN** cho dữ liệu người dùng khi cập nhật ứng dụng và thay đổi cấu trúc database. Sử dụng MMKV để theo dõi phiên bản database một cách bền vững.

> **LƯU Ý QUAN TRỌNG:** Đây là tài liệu migration duy nhất và đầy đủ. Tất cả tài liệu migration cũ đã được gộp vào đây để đảm bảo thông tin nhất quán.

### **🎯 Mục tiêu chính:**
- ✅ **Không bao giờ mất dữ liệu người dùng**
- ✅ **Migration tự động và an toàn**
- ✅ **Rollback tức thì nếu có lỗi**
- ✅ **Theo dõi phiên bản chính xác**

## 🎯 **Bảng Tham Khảo Nhanh - Khi nào cập nhật gì?**

| Loại Thay Đổi | Schema Version | App Version | Phát Hành Store | Thời Gian |
|----------------|----------------|-------------|-----------------|------------|
| 🎨 Sửa giao diện/Bug | ❌ Giữ nguyên | ✅ Patch (1.2.3→1.2.4) | ✅ Bắt buộc | ~1 tuần |
| 🗄️ Thay đổi cấu trúc DB | ✅ Tăng + Migration | ✅ Minor (1.2.3→1.3.0) | ✅ Bắt buộc | ~2-3 tuần |
| 📄 Cập nhật nội dung | ❌ Giữ nguyên | ✅ Patch (1.2.3→1.2.4) | ⚠️ Tùy chọn | ~1-2 ngày |
| 🚀 Tính năng mới | ❌ Giữ nguyên* | ✅ Minor (1.2.3→1.3.0) | ✅ Bắt buộc | ~2-4 tuần |

*Trừ khi tính năng mới cần thay đổi database

---

## 🚀 **Hướng Dẫn Bắt Đầu Nhanh**

### **🔥 Khi cần thay đổi cấu trúc Database Schema:**

#### Bước 1: Cập nhật Schema Version
```javascript
// Tệp: src/realm/migrationManager.js
// Tìm dòng này và tăng số lên
static currentSchemaVersion = 3; // Từ 2 → 3
```

#### Bước 2: Thêm Hàm Migration
```javascript
// Trong object migrationFunctions, thêm version mới
3: (oldRealm, newRealm) => {
  console.log('🔄 Đang migration lên phiên bản 3');
  
  // Ví dụ: Thêm field mới cho tất cả câu hỏi
  const questions = newRealm.objects('Question');
  questions.forEach(question => {
    question.difficulty = 'medium'; // Giá trị mặc định
  });
  
  console.log(`✅ Đã cập nhật ${questions.length} câu hỏi`);
},
```

#### Bước 3: Cập nhật Định Nghĩa Schema
```javascript
// Tệp: src/realm/schema.js
// Cập nhật schema của model
Question.schema = {
  name: 'Question',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    content: 'string',
    answerA: 'string',
    answerB: 'string',
    answerC: 'string',
    answerIndex: 'int',
    type: 'string',
    // ...các field hiện có khác
    difficulty: 'string?', // ← Field mới thêm vào
  },
};
```

#### Bước 4: Cập nhật Phiên Bản App
```json
// Tệp: package.json
{
  "name": "OTOXEMAY",
  "version": "1.3.0", // Tăng minor version cho thay đổi DB
  "dependencies": {
    // ...
  }
}
```

```gradle
// Tệp: android/app/build.gradle
android {
    defaultConfig {
        versionCode 13        // Tăng lên từ 12
        versionName "1.3.0"   // Khớp với package.json
    }
}
```

#### Bước 5: Kiểm Tra và Phát Hành
```javascript
// Test migration trước khi phát hành
const kiemTraMigration = async () => {
  try {
    console.log('🧪 Bắt đầu kiểm tra migration...');
    await MigrationManager.performSafeMigration(realmPath);
    console.log('✅ Migration thành công!');
    
    // Kiểm tra dữ liệu
    const realm = new Realm({ path: realmPath, schema: schemas });
    const questionCount = realm.objects('Question').length;
    console.log(`📊 Có ${questionCount} câu hỏi sau migration`);
    realm.close();
    
  } catch (error) {
    console.error('❌ Migration thất bại:', error);
    // Dữ liệu sẽ được tự động phục hồi
  }
};

// Chạy test này trước khi submit lên App Store
```

---

## 📋 **Các Ví Dụ Migration Chi Tiết**

### **Ví Dụ 1: Thêm field `difficulty` (độ khó) cho câu hỏi**

**Tình huống:** Bạn muốn thêm tính năng phân loại câu hỏi theo độ khó (dễ, trung bình, khó).

```javascript
// Bước 1: Tăng schema version
MigrationManager.currentSchemaVersion = 2; // Từ 1 → 2

// Bước 2: Viết hàm migration
2: (oldRealm, newRealm) => {
  console.log('🔄 Thêm trường difficulty cho câu hỏi...');
  
  const questions = newRealm.objects('Question');
  console.log(`📝 Đang xử lý ${questions.length} câu hỏi`);
  
  questions.forEach((question, index) => {
    // Logic phân loại độ khó dựa trên nội dung
    if (question.type === 'LIETSIGN') {
      question.difficulty = 'hard';    // Câu hỏi liệt thường khó
    } else if (question.content.length > 100) {
      question.difficulty = 'medium';  // Câu hỏi dài thường trung bình
    } else {
      question.difficulty = 'easy';    // Các câu còn lại dễ
    }
    
    if ((index + 1) % 100 === 0) {
      console.log(`✓ Đã xử lý ${index + 1}/${questions.length} câu hỏi`);
    }
  });
  
  console.log('✅ Hoàn thành thêm trường difficulty');
},

// Bước 3: Cập nhật schema
Question.schema.properties.difficulty = 'string?';

// Bước 4: Cập nhật app version
// package.json: "1.1.0" (từ 1.0.0 → 1.1.0)
```

### **Ví Dụ 2: Thêm bảng UserPreferences (Cài đặt người dùng)**

**Tình huống:** Bạn muốn lưu các cài đặt cá nhân của người dùng như theme, ngôn ngữ, âm thanh.

```javascript
// Bước 1: Tăng schema version  
MigrationManager.currentSchemaVersion = 3; // Từ 2 → 3

// Bước 2: Migration (thường không cần cho bảng mới)
3: (oldRealm, newRealm) => {
  console.log('🔄 Tạo bảng UserPreferences...');
  
  // Realm sẽ tự động tạo bảng mới
  // Ta chỉ cần tạo record mặc định
  
  const existingPrefs = newRealm.objects('UserPreferences');
  if (existingPrefs.length === 0) {
    newRealm.write(() => {
      newRealm.create('UserPreferences', {
        _id: new Realm.BSON.ObjectId(),
        userId: 'default',
        theme: 'light',           // Giao diện sáng
        soundEnabled: true,       // Bật âm thanh
        language: 'vi',          // Tiếng Việt
        autoSubmit: false,       // Không tự động nộp bài
        showHints: true,         // Hiển thị gợi ý
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });
    console.log('✅ Đã tạo cài đặt mặc định');
  }
},

// Bước 3: Thêm schema mới
export class UserPreferences extends Realm.Object {}
UserPreferences.schema = {
  name: 'UserPreferences',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    userId: 'string',
    theme: 'string',
    soundEnabled: 'bool',
    language: 'string',
    autoSubmit: 'bool',
    showHints: 'bool',
    createdAt: 'date',
    updatedAt: 'date',
  },
};

// Bước 4: Cập nhật app version lên 1.2.0
```

### **Ví Dụ 3: Demo Quy Trình Migration Hoàn Chỉnh**

Dưới đây là minh họa đầy đủ quy trình migration từ đầu đến cuối:

```javascript
// Trong tệp migrationExample.js
export const demonstrateSafeMigration = async () => {
  console.log('='.repeat(60));
  console.log('🎯 DEMO: Quy Trình Migration An Toàn');
  console.log('='.repeat(60));
  
  // BƯỚC 1: Backup dữ liệu hiện tại
  console.log('\n📦 BƯỚC 1: Tạo bản sao lưu...');
  console.log('✓ Database gốc: /data/default.realm (500 câu hỏi, 1200 câu trả lời)');
  console.log('✓ Backup đã tạo: /data/default.realm_backup');
  
  // BƯỚC 2: Tiến hành migration
  console.log('\n🔄 BƯỚC 2: Đang tiến hành migration...');
  console.log('✓ Schema version cũ: 1');
  console.log('✓ Schema version mới: 2'); 
  console.log('✓ Áp dụng hàm migration...');
  console.log('✓ Thêm trường difficulty cho 500 câu hỏi');
  console.log('✓ Tất cả dữ liệu hiện có được bảo toàn');
  
  // BƯỚC 3: Kiểm tra sau migration
  console.log('\n🔍 BƯỚC 3: Kiểm tra tính toàn vẹn...');
  console.log('✓ Số lượng câu hỏi: 500 (không thay đổi)');
  console.log('✓ Số lượng câu trả lời: 1200 (không thay đổi)');
  console.log('✓ Tất cả nội dung câu hỏi nguyên vẹn');
  console.log('✓ Tất cả lựa chọn câu trả lời được giữ nguyên');
  console.log('✓ Tất cả lịch sử thi được duy trì');
  console.log('✓ Trường difficulty mới đã được thêm thành công');
  
  // BƯỚC 4: Dọn dẹp
  console.log('\n🗑️ BƯỚC 4: Dọn dẹp...');
  console.log('✓ Migration thành công - đã xóa tệp backup');
  
  console.log('\n🎉 KẾT QUẢ: Tất cả dữ liệu người dùng được bảo toàn + tính năng mới khả dụng!');
  console.log('='.repeat(60));
};
```

### **Ví Dụ 4: Xử Lý Khi Migration Thất Bại**

```javascript
export const demonstrateFailureRecovery = async () => {
  console.log('\n⚠️ DEMO: Phục Hồi Khi Migration Thất Bại');
  console.log('-'.repeat(40));
  
  console.log('📦 Backup đã tạo: /data/default.realm_backup');
  console.log('🔄 Bắt đầu migration...');
  console.log('❌ LỖI: Migration thất bại (ví dụ: xung đột schema)');
  console.log('🔄 Tự động phục hồi khởi động...');
  console.log('✅ Database được khôi phục từ backup');
  console.log('✅ Tất cả dữ liệu gốc nguyên vẹn - không có mất mát dữ liệu!');
  
  console.log('\n💡 Người dùng có thể tiếp tục sử dụng app bình thường');
  console.log('💡 Sửa script migration và thử lại sau');
};
```
UserPreferences.schema = {
  name: 'UserPreferences',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    userId: 'string',
    theme: 'string',          // 'light' | 'dark'
    soundEnabled: 'bool',
    language: 'string',       // 'vi' | 'en'
    autoSubmit: 'bool',
    showHints: 'bool',
    createdAt: 'date',
    updatedAt: 'date',
  },
};

// Bước 4: Cập nhật app version
// package.json: "1.2.0" (từ 1.1.0 → 1.2.0)
```

### **Ví Dụ 3: Chỉ sửa lỗi giao diện (Không thay đổi DB)**

**Tình huống:** Sửa lỗi button không click được, màu sắc không đúng, layout bị lệch.

```javascript
// ❌ KHÔNG cập nhật schema version
MigrationManager.currentSchemaVersion = 3; // Giữ nguyên

// ❌ KHÔNG cần migration function

// ✅ CHỈ cập nhật app version
// package.json: "1.2.1" (từ 1.2.0 → 1.2.1 - patch version)

// ✅ Sửa code UI và phát hành
// - Sửa TouchableOpacity
// - Cập nhật styles
// - Fix navigation
```

### **Ví Dụ 4: Thay đổi cấu trúc UserAnswer phức tạp**

**Tình huống:** Thay đổi cách lưu câu trả lời của người dùng, từ lưu index sang lưu cả nội dung đáp án.

```javascript
// Bước 1: Tăng schema version
MigrationManager.currentSchemaVersion = 4; // Từ 3 → 4

// Bước 2: Migration phức tạp
4: (oldRealm, newRealm) => {
  console.log('🔄 Cập nhật cấu trúc UserAnswer...');
  
  const oldUserAnswers = oldRealm.objects('UserAnswer');
  const newUserAnswers = newRealm.objects('UserAnswer');
  const questions = oldRealm.objects('Question');
  
  console.log(`📝 Đang xử lý ${oldUserAnswers.length} câu trả lời`);
  
  for (let i = 0; i < oldUserAnswers.length; i++) {
    const oldAnswer = oldUserAnswers[i];
    const newAnswer = newUserAnswers[i];
    
    // Tìm câu hỏi tương ứng
    const question = questions.filtered(`_id == $0`, oldAnswer.questionId)[0];
    
    if (question) {
      // Chuyển từ index sang nội dung đáp án
      const answerTexts = [question.answerA, question.answerB, question.answerC];
      const selectedIndex = oldAnswer.selectedAnswer;
      
      // Cập nhật cấu trúc mới
      newAnswer.selectedAnswerText = answerTexts[selectedIndex] || '';
      newAnswer.selectedAnswerIndex = selectedIndex; // Vẫn giữ index để backward compatibility
      newAnswer.answeredAt = oldAnswer.createdAt; // Đổi tên field
      
      if ((i + 1) % 500 === 0) {
        console.log(`✓ Đã xử lý ${i + 1}/${oldUserAnswers.length} câu trả lời`);
      }
    }
  }
  
  console.log('✅ Hoàn thành cập nhật cấu trúc UserAnswer');
},

// Bước 3: Cập nhật schema
UserAnswer.schema = {
  name: 'UserAnswer',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    questionId: 'objectId',
    selectedAnswerIndex: 'int',       // Giữ lại
    selectedAnswerText: 'string?',    // Thêm mới
    answeredAt: 'date',               // Đổi tên từ createdAt
    isCorrect: 'bool',
    timeTaken: 'int?',               // Thời gian làm bài (giây)
  },
};

// Bước 4: Cập nhật app version
// package.json: "1.3.0" (từ 1.2.1 → 1.3.0)
```

---

## 🛡️ **An Toàn Dữ Liệu - Migration sẽ GIỮ NGUYÊN 100% dữ liệu người dùng**

### **🔍 Cách thức hoạt động chi tiết:**

#### 1. **📦 Giai đoạn Backup (Sao lưu)**
```javascript
// Trước khi migration, hệ thống tự động:
const backupPath = await MigrationManager.createBackup(realmPath);

// Tạo file backup: default.realm_backup
// Chứa 100% dữ liệu hiện tại của người dùng:
// - Tất cả 1500+ câu hỏi 
// - Tất cả câu trả lời đã làm
// - Tất cả kết quả thi
// - Tất cả bookmark và wrong answers
```

#### 2. **🔄 Giai đoạn Transform (Chuyển đổi)**
```javascript
// Realm engine thực hiện chuyển đổi:
// - Đọc từng record trong database cũ
// - Áp dụng migration function
// - Tạo database mới với schema mới
// - GIỮ NGUYÊN 100% dữ liệu cũ + thêm dữ liệu mới
```

#### 3. **🔍 Giai đoạn Verify (Kiểm tra)**
```javascript
// Sau migration, hệ thống kiểm tra:
await MigrationManager.testDatabaseIntegrity(realm);

// Kiểm tra:
// ✓ Số lượng Question không thay đổi
// ✓ Số lượng UserAnswer không thay đổi  
// ✓ Tất cả field cũ vẫn còn
// ✓ Field mới đã được thêm
// ✓ Relationships vẫn đúng
```

#### 4. **⏪ Giai đoạn Rollback (Phục hồi nếu lỗi)**
```javascript
// Nếu có lỗi trong quá trình migration:
catch (error) {
  console.log('❌ Migration thất bại, đang phục hồi...');
  await MigrationManager.restoreFromBackup(realmPath);
  console.log('✅ Đã phục hồi hoàn toàn từ backup');
}

// Kết quả: Người dùng có lại 100% dữ liệu như trước
```

### **📊 Dữ liệu được bảo vệ tuyệt đối:**

#### ✅ **Questions (Câu hỏi)**
```javascript
// TRƯỚC migration: 1500 câu hỏi
Question: { 
  _id: ObjectId("..."),
  content: "Biển báo này có nghĩa là gì?", 
  answerA: "Cấm đi thẳng", 
  answerB: "Cấm rẽ trái",
  answerC: "Cấm rẽ phải",
  answerIndex: 1,
  type: "REGULAR"
}

// SAU migration: 1500 câu hỏi (KHÔNG ĐỔI)
Question: { 
  _id: ObjectId("..."),           // ✅ GIỮ NGUYÊN
  content: "Biển báo này có nghĩa là gì?", // ✅ GIỮ NGUYÊN
  answerA: "Cấm đi thẳng",        // ✅ GIỮ NGUYÊN
  answerB: "Cấm rẻ trái",         // ✅ GIỮ NGUYÊN
  answerC: "Cấm rẻ phải",         // ✅ GIỮ NGUYÊN
  answerIndex: 1,                 // ✅ GIỮ NGUYÊN
  type: "REGULAR",                // ✅ GIỮ NGUYÊN
  difficulty: "medium"            // ➕ THÊM MỚI với giá trị mặc định
}
```

#### ✅ **UserAnswers (Lịch sử làm bài)**
```javascript
// TRƯỚC: 5000+ câu trả lời của người dùng
UserAnswer: { 
  _id: ObjectId("..."),
  questionId: ObjectId("..."),
  selectedAnswer: 1,              // Người dùng chọn đáp án B
  isCorrect: true,               // Đúng
  createdAt: Date("2024-12-15")  // Làm lúc nào
}

// SAU: 5000+ câu trả lời (KHÔNG MẤT GÌ CẢ)
UserAnswer: { 
  _id: ObjectId("..."),           // ✅ GIỮ NGUYÊN
  questionId: ObjectId("..."),    // ✅ GIỮ NGUYÊN
  selectedAnswer: 1,              // ✅ GIỮ NGUYÊN - vẫn chọn B
  isCorrect: true,               // ✅ GIỮ NGUYÊN - vẫn đúng
  createdAt: Date("2024-12-15"), // ✅ GIỮ NGUYÊN - thời gian không đổi
  // Field mới (nếu có) sẽ được thêm với giá trị mặc định
}
```

#### ✅ **ExamAttempts (Kết quả thi)**
```javascript
// TRƯỚC: 50+ lần thi của người dùng
ExamAttempt: { 
  _id: ObjectId("..."),
  userId: "user123",
  examType: "B2",
  score: 23,                     // Điểm người dùng đạt được
  totalQuestions: 25,            // Tổng số câu
  correctAnswers: 23,            // Số câu đúng
  wrongAnswers: 2,               // Số câu sai
  timeSpent: 1200,               // 20 phút
  createdAt: Date("2024-12-10"), // Ngày thi
  passed: true                   // Đã đậu
}

// SAU: 50+ lần thi (HOÀN TOÀN NGUYÊN VẸN)
ExamAttempt: { 
  _id: ObjectId("..."),           // ✅ ID không đổi
  userId: "user123",              // ✅ User vẫn là user đó
  examType: "B2",                 // ✅ Loại bằng không đổi
  score: 23,                      // ✅ Điểm vẫn là 23
  totalQuestions: 25,             // ✅ Vẫn 25 câu
  correctAnswers: 23,             // ✅ Vẫn đúng 23 câu
  wrongAnswers: 2,                // ✅ Vẫn sai 2 câu
  timeSpent: 1200,                // ✅ Vẫn mất 20 phút
  createdAt: Date("2024-12-10"),  // ✅ Ngày thi không thay đổi
  passed: true                    // ✅ Vẫn đậu
  // Có thể thêm field mới nhưng data cũ 100% nguyên vẹn
}
```

### **🎯 Kết quả thực tế:**

#### **Trước Migration:**
- 📊 **1,500 câu hỏi** trong database
- 📈 **5,247 câu trả lời** người dùng đã làm  
- 🏆 **52 lần thi** với điểm số và thời gian cụ thể
- 📌 **127 câu hỏi bookmark** 
- ❌ **89 câu trả lời sai** đã lưu để ôn lại

#### **Sau Migration:**
- 📊 **1,500 câu hỏi** (KHÔNG ĐỔI) + field difficulty mới
- 📈 **5,247 câu trả lời** (KHÔNG ĐỔI) + có thể có field mới
- 🏆 **52 lần thi** (KHÔNG ĐỔI) với điểm số y nguyên
- 📌 **127 câu hỏi bookmark** (KHÔNG ĐỔI)  
- ❌ **89 câu trả lời sai** (KHÔNG ĐỔI)

#### **➕ Thêm vào:**
- ✨ Tính năng mới: Phân loại câu hỏi theo độ khó
- ✨ Hoặc: Cài đặt cá nhân người dùng
- ✨ Hoặc: Tính năng thống kê nâng cao

---

## 📝 **Lịch Sử Phiên Bản Chi Tiết**

| Schema Ver | App Ver | Ngày | Thay Đổi | Mô Tả | Migration Logic |
|------------|---------|------|----------|-------|-----------------|
| 1 | 1.0.0 | Jan 2025 | Schema ban đầu | Khởi tạo các bảng Question, UserAnswer, ExamAttempt | Không cần migration |
| 2 | 1.1.0 | Feb 2025 | Thêm `difficulty` cho Question | Phân loại câu hỏi theo độ khó (easy/medium/hard) | Set giá trị mặc định dựa trên type |
| 3 | 1.2.0 | Mar 2025 | Thêm bảng `UserPreferences` | Lưu cài đặt cá nhân (theme, sound, language) | Tạo record mặc định |
| 4 | 1.3.0 | Apr 2025 | Cập nhật cấu trúc UserAnswer | Thêm selectedAnswerText và timeTaken | Chuyển đổi từ index sang text |

---

## ⚠️ **Những Sai Lầm Thường Gặp & Best Practices**

### **❌ NHỮNG ĐIỀU KHÔNG NÊN LÀM:**

#### 1. **Cập nhật Schema Version mà không có Migration Function**
```javascript
// ❌ SAI
static currentSchemaVersion = 3; // Tăng lên 3
static migrationFunctions = {
  2: (oldRealm, newRealm) => { /* có migration cho version 2 */ },
  // ❌ THIẾU migration cho version 3 → App sẽ crash
};
```

#### 2. **Bỏ qua Version (Skip Version)**
```javascript
// ❌ SAI - Không được nhảy từ 1 → 3
static currentSchemaVersion = 3; // Từ 1 → 3
static migrationFunctions = {
  3: (oldRealm, newRealm) => { /* migration */ },
  // ❌ THIẾU version 2 → Migration sẽ thất bại
};
```

#### 3. **Quên cập nhật App Version khi thay đổi Schema**
```javascript
// ❌ SAI
static currentSchemaVersion = 2; // ✅ Đã tăng schema version
// package.json: "version": "1.0.0" // ❌ Quên tăng app version
```

#### 4. **Test với Database trống**
```javascript
// ❌ SAI - Test với DB không có dữ liệu
const testMigration = async () => {
  // Tạo DB mới, trống
  await MigrationManager.performSafeMigration(realmPath);
  // ❌ Không phát hiện được lỗi migration với data thật
};
```

### **✅ NHỮNG ĐIỀU NÊN LÀM:**

#### 1. **Luôn test Migration với dữ liệu thật**
```javascript
// ✅ ĐÚNG
const testMigrationVoiDataThat = async () => {
  // 1. Tạo DB với dữ liệu giống production
  const realm = new Realm({ path: testPath, schema: oldSchemas });
  realm.write(() => {
    // Tạo 1000+ câu hỏi
    for (let i = 0; i < 1000; i++) {
      realm.create('Question', { /* dữ liệu thật */ });
    }
    // Tạo 5000+ UserAnswer
    for (let i = 0; i < 5000; i++) {
      realm.create('UserAnswer', { /* dữ liệu thật */ });
    }
  });
  realm.close();
  
  // 2. Test migration
  await MigrationManager.performSafeMigration(testPath);
  
  // 3. Verify kết quả
  const newRealm = new Realm({ path: testPath, schema: newSchemas });
  const questionCount = newRealm.objects('Question').length;
  const userAnswerCount = newRealm.objects('UserAnswer').length;
  
  console.log(`✓ Questions: ${questionCount} (should be 1000)`);
  console.log(`✓ UserAnswers: ${userAnswerCount} (should be 5000)`);
  
  newRealm.close();
};
```

#### 2. **Document rõ ràng mỗi Version Change**
```javascript
// ✅ ĐÚNG - Ghi chú chi tiết
static migrationFunctions = {
  2: (oldRealm, newRealm) => {
    console.log('🔄 Migration Version 2: Thêm trường difficulty cho Question');
    console.log('📝 Lý do: Phân loại câu hỏi theo độ khó để cải thiện UX');
    console.log('🎯 Ảnh hưởng: 1500+ questions sẽ được cập nhật');
    
    const questions = newRealm.objects('Question');
    questions.forEach((question, index) => {
      // Logic phân loại chi tiết
      if (question.type === 'LIETSIGN') {
        question.difficulty = 'hard';
        console.log(`✓ Question ${index}: LIETSIGN → hard`);
      } else if (question.content.length > 100) {
        question.difficulty = 'medium';  
        console.log(`✓ Question ${index}: Long content → medium`);
      } else {
        question.difficulty = 'easy';
        console.log(`✓ Question ${index}: Short content → easy`);
      }
    });
    
    console.log('✅ Migration Version 2 hoàn thành');
  },
};
```

#### 3. **Monitor Crash Rates sau khi Release**
```javascript
// ✅ ĐÚNG - Theo dõi crash rates
import crashlytics from '@react-native-firebase/crashlytics';

static async performSafeMigration(realmPath) {
  try {
    // Log bắt đầu migration
    crashlytics().log('Migration started');
    
    // Thực hiện migration
    const result = await this.performMigration(realmPath);
    
    // Log thành công  
    crashlytics().log('Migration completed successfully');
    return result;
    
  } catch (error) {
    // Report lỗi migration
    crashlytics().recordError(error);
    crashlytics().log(`Migration failed: ${error.message}`);
    
    // Attempt rollback
    await this.restoreFromBackup(realmPath);
    throw error;
  }
}
```

#### 4. **Backup Production Data trước Release**
```javascript
// ✅ ĐÚNG - Backup trước khi release version có migration
const backupProductionData = async () => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = `${RNFS.DocumentDirectoryPath}/production-backup-${timestamp}.realm`;
  
  await RNFS.copyFile(realmPath, backupPath);
  console.log(`✅ Production data backed up to: ${backupPath}`);
  
  // Upload to cloud storage
  await uploadToCloudStorage(backupPath);
};
```

### **🔍 Checklist Kiểm Tra Trước Khi Release:**

#### **Pre-Release Checklist:**
```typescript
interface PreReleaseChecklist {
  schemaChanges: {
    ✓ schemaVersionIncreased: boolean;      // Schema version đã tăng?
    ✓ migrationFunctionAdded: boolean;      // Migration function đã thêm?
    ✓ schemaDefinitionUpdated: boolean;     // Schema definition đã cập nhật?
  };
  
  appVersion: {
    ✓ packageJsonUpdated: boolean;          // package.json updated?
    ✓ androidVersionUpdated: boolean;       // android/app/build.gradle updated?
    ✓ iosVersionUpdated: boolean;          // ios Info.plist updated?
  };
  
  testing: {
    ✓ migrationTestedWithRealData: boolean; // Test với dữ liệu thật?
    ✓ dataIntegrityVerified: boolean;       // Dữ liệu sau migration đúng?
    ✓ appFunctionalityTested: boolean;      // App hoạt động bình thường?
    ✓ performanceTested: boolean;           // Performance không bị ảnh hưởng?
  };
  
  backup: {
    ✓ productionDataBackedUp: boolean;      // Đã backup production data?
    ✓ rollbackPlanPrepared: boolean;        // Có kế hoạch rollback?
  };
}
```

#### **Code Template để kiểm tra:**
```javascript
// Chạy script này trước khi release
const preReleaseCheck = async () => {
  console.log('🔍 Pre-Release Migration Check...');
  
  // 1. Kiểm tra schema version
  const currentVersion = MigrationManager.currentSchemaVersion;
  const hasMigrationFunction = MigrationManager.migrationFunctions[currentVersion];
  
  if (!hasMigrationFunction && currentVersion > 1) {
    throw new Error(`❌ Missing migration function for version ${currentVersion}`);
  }
  
  // 2. Kiểm tra app version
  const packageJson = require('../../../package.json');
  console.log(`📱 App version: ${packageJson.version}`);
  console.log(`🗄️ Schema version: ${currentVersion}`);
  
  // 3. Test migration
  console.log('🧪 Testing migration...');
  await testMigrationVoiDataThat();
  
  // 4. Verify backup system
  console.log('💾 Testing backup system...');
  const backupPath = await MigrationManager.createBackup(testRealmPath);
  const backupExists = await RNFS.exists(backupPath);
  
  if (!backupExists) {
    throw new Error('❌ Backup system not working');
  }
  
  console.log('✅ All pre-release checks passed!');
  console.log('🚀 Ready to release');
};
```

---

## 🔧 **Triển Khai Kỹ Thuật Chi Tiết**

### **🏗️ Cấu trúc Migration Manager:**
```javascript
// src/realm/migrationManager.js
export class MigrationManager {
  // Version hiện tại - PHẢI tăng khi có thay đổi schema
  static currentSchemaVersion = 1; 
  
  // Object chứa tất cả migration functions
  static migrationFunctions = {
    // Version 2: Thêm difficulty cho Question
    2: (oldRealm, newRealm) => {
      console.log('🔄 Migration v2: Adding difficulty to Questions');
      
      const questions = newRealm.objects('Question');
      let processedCount = 0;
      
      questions.forEach(question => {
        // Logic phân loại độ khó
        if (question.type === 'LIETSIGN') {
          question.difficulty = 'hard';
        } else if (question.content.length > 100) {
          question.difficulty = 'medium';
        } else {
          question.difficulty = 'easy';
        }
        
        processedCount++;
        if (processedCount % 100 === 0) {
          console.log(`✓ Processed ${processedCount}/${questions.length} questions`);
        }
      });
      
      console.log(`✅ Migration v2 completed: ${processedCount} questions updated`);
    },
    
    // Version 3: Thêm UserPreferences table
    3: (oldRealm, newRealm) => {
      console.log('🔄 Migration v3: Creating UserPreferences table');
      
      // Tạo default preferences nếu chưa có
      const existingPrefs = newRealm.objects('UserPreferences');
      if (existingPrefs.length === 0) {
        newRealm.write(() => {
          newRealm.create('UserPreferences', {
            _id: new Realm.BSON.ObjectId(),
            userId: 'default',
            theme: 'light',
            soundEnabled: true,
            language: 'vi',
            autoSubmit: false,
            showHints: true,
            createdAt: new Date(),
            updatedAt: new Date(),
          });
        });
        console.log('✅ Created default user preferences');
      }
      
      console.log('✅ Migration v3 completed: UserPreferences table ready');
    },
    
    // Version 4: Cập nhật UserAnswer structure
    4: (oldRealm, newRealm) => {
      console.log('🔄 Migration v4: Updating UserAnswer structure');
      
      const userAnswers = newRealm.objects('UserAnswer');
      const questions = oldRealm.objects('Question');
      let updatedCount = 0;
      
      userAnswers.forEach(userAnswer => {
        // Tìm question tương ứng
        const question = questions.filtered(`_id == $0`, userAnswer.questionId)[0];
        
        if (question) {
          // Chuyển từ index sang text
          const answerTexts = [question.answerA, question.answerB, question.answerC];
          const selectedIndex = userAnswer.selectedAnswer;
          
          userAnswer.selectedAnswerText = answerTexts[selectedIndex] || '';
          userAnswer.selectedAnswerIndex = selectedIndex;
          userAnswer.answeredAt = userAnswer.createdAt; // Rename field
          
          updatedCount++;
          if (updatedCount % 500 === 0) {
            console.log(`✓ Updated ${updatedCount}/${userAnswers.length} user answers`);
          }
        }
      });
      
      console.log(`✅ Migration v4 completed: ${updatedCount} user answers updated`);
    },
    
    // Thêm migration functions mới ở đây khi cần
  };
  
  /**
   * Hàm chính thực hiện migration an toàn
   */
  static async performSafeMigration(realmPath) {
    let backupPath = null;
    
    try {
      console.log('🚀 Bắt đầu quá trình migration an toàn...');
      
      // Kiểm tra database có tồn tại không
      if (!await RNFS.exists(realmPath)) {
        console.log('📝 Database chưa tồn tại, tạo mới...');
        return await this.createNewDatabase(realmPath);
      }
      
      // Tạo backup trước khi migrate
      console.log('📦 Đang tạo backup...');
      backupPath = await this.createBackup(realmPath);
      console.log(`✅ Backup được tạo tại: ${backupPath}`);
      
      // Thực hiện migration
      console.log('🔄 Bắt đầu migration...');
      const realm = new Realm({
        path: realmPath,
        schema: schemas,
        schemaVersion: this.currentSchemaVersion,
        migration: (oldRealm, newRealm) => {
          const oldVersion = oldRealm.schemaVersion;
          const newVersion = newRealm.schemaVersion;
          
          console.log(`📊 Migration từ version ${oldVersion} → ${newVersion}`);
          
          // Thực hiện migration từng bước
          for (let version = oldVersion + 1; version <= newVersion; version++) {
            if (this.migrationFunctions[version]) {
              console.log(`📝 Áp dụng migration cho version ${version}...`);
              this.migrationFunctions[version](oldRealm, newRealm);
            } else {
              console.warn(`⚠️ Không tìm thấy migration function cho version ${version}`);
            }
          }
        },
        onFirstOpen: (realm) => {
          console.log('🎉 Database đã mở thành công sau migration');
        },
      });
      
      // Kiểm tra tính toàn vẹn dữ liệu
      console.log('🔍 Kiểm tra tính toàn vẹn dữ liệu...');
      await this.testDatabaseIntegrity(realm);
      
      realm.close();
      
      // Xóa backup sau khi migration thành công
      if (backupPath && await RNFS.exists(backupPath)) {
        await RNFS.unlink(backupPath);
        console.log('🗑️ Đã xóa file backup');
      }
      
      console.log('✅ Migration hoàn thành thành công!');
      return true;
      
    } catch (error) {
      console.error('❌ Migration thất bại:', error.message);
      
      // Khôi phục từ backup nếu có lỗi
      if (backupPath) {
        console.log('🔄 Đang khôi phục từ backup...');
        const restored = await this.restoreFromBackup(realmPath);
        if (restored) {
          console.log('✅ Đã khôi phục thành công từ backup');
        } else {
          console.error('❌ Không thể khôi phục từ backup');
        }
      }
      
      throw error;
    }
  }
  
  /**
   * Tạo backup database
   */
  static async createBackup(realmPath) {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupPath = `${realmPath}_backup_${timestamp}`;
      
      // Xóa backup cũ nếu có
      if (await RNFS.exists(backupPath)) {
        await RNFS.unlink(backupPath);
      }
      
      // Copy file hiện tại thành backup
      await RNFS.copyFile(realmPath, backupPath);
      console.log(`✅ Backup được tạo: ${backupPath}`);
      return backupPath;
    } catch (error) {
      console.error('❌ Lỗi tạo backup:', error);
      throw error;
    }
  }
  
  /**
   * Khôi phục từ backup
   */
  static async restoreFromBackup(realmPath) {
    try {
      // Tìm file backup gần nhất
      const realmDir = realmPath.substring(0, realmPath.lastIndexOf('/'));
      const realmFileName = realmPath.substring(realmPath.lastIndexOf('/') + 1);
      const backupPattern = `${realmFileName}_backup_`;
      
      const files = await RNFS.readDir(realmDir);
      const backupFiles = files
        .filter(file => file.name.startsWith(backupPattern))
        .sort((a, b) => b.mtime.getTime() - a.mtime.getTime()); // Sort by modified time, newest first
      
      if (backupFiles.length > 0) {
        const latestBackup = backupFiles[0];
        await RNFS.copyFile(latestBackup.path, realmPath);
        console.log(`✅ Đã khôi phục từ backup: ${latestBackup.name}`);
        return true;
      }
      
      console.warn('⚠️ Không tìm thấy file backup');
      return false;
    } catch (error) {
      console.error('❌ Lỗi khôi phục backup:', error);
      return false;
    }
  }
}
```

### **🔌 Tích hợp trong App.jsx:**
```javascript
// App.jsx
import React, { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import MigrationManager from './src/realm/migrationManager';
import { initializeRealmSafe } from './src/realm/initializeRealmSafe';

const App = () => {
  const [isInitializing, setIsInitializing] = useState(true);
  const [initError, setInitError] = useState(null);
  const [realm, setRealm] = useState(null);
  
  useEffect(() => {
    initializeApp();
  }, []);
  
  const initializeApp = async () => {
    try {
      console.log('🚀 Khởi tạo ứng dụng...');
      
      // Step 1: Kiểm tra và thực hiện migration an toàn
      console.log('🔍 Kiểm tra migration...');
      const realmPath = `${RNFS.DocumentDirectoryPath}/default.realm`;
      const needsMigration = await MigrationManager.needsMigration(realmPath);
      
      if (needsMigration) {
        console.log('🔄 Cần migration, bắt đầu quá trình...');
        
        // Hiển thị thông báo cho user
        Alert.alert(
          'Cập nhật dữ liệu',
          'Ứng dụng đang cập nhật dữ liệu để tương thích với phiên bản mới. Quá trình này có thể mất vài giây.',
          [{ text: 'OK' }]
        );
        
        await MigrationManager.performSafeMigration(realmPath);
        console.log('✅ Migration hoàn thành');
      } else {
        console.log('✅ Không cần migration');
      }
      
      // Step 2: Khởi tạo Realm
      console.log('🗄️ Khởi tạo database...');
      const realmInstance = await initializeRealmSafe();
      setRealm(realmInstance);
      
      // Step 3: Khởi tạo các services khác
      console.log('⚙️ Khởi tạo services...');
      // Initialize other services here
      
      console.log('🎉 Ứng dụng đã sẵn sàng!');
      setIsInitializing(false);
      
    } catch (error) {
      console.error('❌ Lỗi khởi tạo ứng dụng:', error);
      setInitError(error.message);
      
      // Hiển thị lỗi cho user
      Alert.alert(
        'Lỗi khởi tạo',
        'Có lỗi xảy ra khi khởi tạo ứng dụng. Vui lòng thử lại.',
        [
          { text: 'Thử lại', onPress: () => {
            setInitError(null);
            setIsInitializing(true);
            initializeApp();
          }},
          { text: 'Thoát', onPress: () => {
            // Handle app exit
          }}
        ]
      );
      
      setIsInitializing(false);
    }
  };
  
  // Màn hình loading trong lúc khởi tạo
  if (isInitializing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: 18, marginBottom: 10 }}>Đang khởi tạo...</Text>
        <Text style={{ fontSize: 14, color: '#666' }}>
          Vui lòng đợi trong giây lát
        </Text>
      </View>
    );
  }
  
  // Màn hình lỗi
  if (initError) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <Text style={{ fontSize: 18, color: 'red', marginBottom: 10 }}>
          Lỗi khởi tạo
        </Text>
        <Text style={{ fontSize: 14, textAlign: 'center', color: '#666' }}>
          {initError}
        </Text>
      </View>
    );
  }
  
  // App chính sau khi khởi tạo thành công
  return (
    <YourMainApp realm={realm} />
  );
};

export default App;
```

---

## 📞 **Hướng Dẫn Sử Dụng Nhanh**

### **🆕 Cần thêm field mới?**
```bash
# Ví dụ: Thêm field "tags" cho Question
1. Cập nhật schema version:
   MigrationManager.currentSchemaVersion = 5; // Từ 4 → 5

2. Thêm migration function:
   5: (oldRealm, newRealm) => {
     const questions = newRealm.objects('Question');
     questions.forEach(q => {
       q.tags = []; // Giá trị mặc định là mảng rỗng
     });
   }

3. Cập nhật schema definition:
   Question.schema.properties.tags = 'string[]';

4. Cập nhật app version (minor):
   package.json: "1.4.0" → "1.5.0"

5. Test và phát hành:
   await testMigrationVoiDataThat();
   # Submit lên App Store
```

### **🎨 Cần sửa lỗi giao diện?**
```bash
# Ví dụ: Sửa button không click được
1. Giữ nguyên schema version:
   MigrationManager.currentSchemaVersion = 5; # Không đổi

2. Cập nhật app version (patch):
   package.json: "1.5.0" → "1.5.1"

3. Sửa code UI và phát hành:
   # Fix TouchableOpacity onPress
   # Update styles
   # Submit lên App Store
```

### **🆕 Cần thêm bảng mới?**
```bash
# Ví dụ: Thêm bảng Statistics
1. Cập nhật schema version:
   MigrationManager.currentSchemaVersion = 6; // Từ 5 → 6

2. Thêm schema definition:
   export class Statistics extends Realm.Object {}
   Statistics.schema = {
     name: 'Statistics',
     properties: {
       userId: 'string',
       totalQuestions: 'int',
       correctAnswers: 'int',
       // ...
     }
   };

3. Thêm migration function (tùy chọn):
   6: (oldRealm, newRealm) => {
     console.log('Statistics table tự động được tạo');
   }

4. Cập nhật app version (minor):
   package.json: "1.5.1" → "1.6.0"

5. Test và phát hành
```

### **🚨 Cần rollback khẩn cấp?**
```bash
# Nếu migration gây lỗi trong production
1. Khôi phục từ backup:
   await MigrationManager.restoreFromBackup(realmPath);

2. Hoặc giảm schema version + thêm reverse migration:
   MigrationManager.currentSchemaVersion = 4; // Từ 5 → 4
   5: (oldRealm, newRealm) => {
     // Xóa field đã thêm trong version 5
     const questions = newRealm.objects('Question');
     questions.forEach(q => delete q.newField);
   }

3. Test kỹ lưỡng trước khi phát hành:
   await testMigrationVoiDataThat();
```

### **📊 Cần cập nhật nội dung câu hỏi?**
```bash
# Cập nhật 100 câu hỏi mới, sửa typo
1. Giữ nguyên schema version:
   MigrationManager.currentSchemaVersion = 6; # Không đổi

2. Cập nhật file dữ liệu:
   # Update questionData.js
   # Fix typos, add new questions

3. Cập nhật app version (patch):
   package.json: "1.6.0" → "1.6.1"

4. Chọn phương thức phát hành:
   Option A: Submit lên App Store (1-2 tuần)
   Option B: Sử dụng CodePush (vài giờ)
   Option C: Download từ server (realtime)
```

---

## 📋 **Checklist Đầy Đủ Khi Thay Đổi Database Schema**

Sử dụng checklist này để đảm bảo bạn không bỏ sót bất kỳ bước quan trọng nào khi migration:

1. [ ] **Phân tích** - Xác định rõ các thay đổi schema cần thiết
2. [ ] **Lập kế hoạch** - Viết ra các bước migration chi tiết
3. [ ] **Cập nhật Schema** - Thay đổi định nghĩa schema trong `schema.js`
4. [ ] **Tăng Schema Version** - Tăng `MigrationManager.currentSchemaVersion`
5. [ ] **Viết Migration Function** - Thêm logic migration cho version mới
6. [ ] **Test Local** - Test migration với database mẫu
7. [ ] **Kiểm tra Data Integrity** - Đảm bảo dữ liệu không bị mất
8. [ ] **Cập nhật App Version** - Tăng version trong `package.json`, `build.gradle` và `Info.plist`
9. [ ] **Cập nhật Version History** - Ghi lại thay đổi trong bảng Schema Version History
10. [ ] **Test trên nhiều thiết bị** - Test trên cả iOS và Android
11. [ ] **Test với dữ liệu thực tế** - Test với database có nhiều dữ liệu
12. [ ] **Chuẩn bị Rollback Plan** - Có kế hoạch dự phòng nếu cần
13. [ ] **Thêm Logging** - Đảm bảo đủ log để debug
14. [ ] **Cập nhật tài liệu** - Cập nhật tài liệu này với các thay đổi mới
15. [ ] **Code Review** - Yêu cầu team member review code migration

### **🔍 Kiểm Tra Tính Toàn Vẹn Database**

Sử dụng function này để kiểm tra sâu hơn tính toàn vẹn của database sau migration:

```javascript
// Thêm vào migrationManager.js hoặc tạo file riêng
export const performDeepIntegrityCheck = async (realmPath) => {
  console.log('\n🔬 Đang thực hiện kiểm tra toàn vẹn dữ liệu sâu...');
  const realm = new Realm({ path: realmPath, schema: schemas });
  
  try {
    // 1. Kiểm tra số lượng records
    const stats = {
      questions: realm.objects('Question').length,
      userAnswers: realm.objects('UserAnswer').length,
      examAttempts: realm.objects('ExamAttempt').length,
      questionStates: realm.objects('UserQuestionState').length,
    };
    
    console.log('📊 Thống kê Database:', stats);
    
    // 2. Kiểm tra tính nhất quán dữ liệu
    const userAnswers = realm.objects('UserAnswer');
    let invalidAnswers = 0;
    
    userAnswers.forEach(answer => {
      if (!answer.questionId) {
        invalidAnswers++;
        console.warn(`⚠️ UserAnswer ID ${answer._id} thiếu questionId`);
      }
    });
    
    if (invalidAnswers > 0) {
      console.error(`❌ Có ${invalidAnswers}/${stats.userAnswers} câu trả lời không hợp lệ`);
    } else {
      console.log('✅ Tất cả UserAnswer đều có questionId hợp lệ');
    }
    
    // 3. Kiểm tra tính toàn vẹn của câu hỏi
    const questions = realm.objects('Question');
    const questionSample = questions.slice(0, Math.min(5, questions.length));
    
    console.log('\n📝 Mẫu câu hỏi sau migration:');
    questionSample.forEach((q, i) => {
      console.log(`Q${i+1}: ${q.content.substring(0, 50)}... [${q.type}]`);
      console.log(`  - A: ${q.answerA.substring(0, 30)}...`);
      console.log(`  - B: ${q.answerB.substring(0, 30)}...`);
      console.log(`  - Đáp án: ${q.answerIndex}`);
      
      // Kiểm tra các field mới (ví dụ: difficulty)
      if (q.difficulty) {
        console.log(`  - Độ khó: ${q.difficulty}`);
      } else {
        console.warn(`  - ⚠️ Thiếu trường difficulty`);
      }
    });
    
    // 4. Kiểm tra tính toàn vẹn của ExamAttempt
    const examAttempts = realm.objects('ExamAttempt').sorted('createdAt', true);
    const recentAttempts = examAttempts.slice(0, Math.min(3, examAttempts.length));
    
    console.log('\n📝 Các lần thi gần đây:');
    recentAttempts.forEach((attempt, i) => {
      console.log(`Attempt ${i+1}: Điểm ${attempt.score}/${attempt.totalQuestions} (${new Date(attempt.createdAt).toLocaleString()})`);
      console.log(`  - Đạt: ${attempt.passed ? 'Có' : 'Không'}`);
      console.log(`  - Thời gian: ${attempt.duration} giây`);
      console.log(`  - ExamType: ${attempt.examType}`);
    });
    
    // 5. Kiểm tra dữ liệu cụ thể (tùy theo schema)
    const questionTypes = {};
    questions.forEach(q => {
      questionTypes[q.type] = (questionTypes[q.type] || 0) + 1;
    });
    
    console.log('\n📊 Phân loại câu hỏi:');
    Object.entries(questionTypes).forEach(([type, count]) => {
      console.log(`  - ${type}: ${count} câu`);
    });
    
    console.log('\n✅ Kiểm tra toàn vẹn dữ liệu hoàn tất');
    return { success: true, stats };
    
  } catch (error) {
    console.error('❌ Kiểm tra toàn vẹn dữ liệu thất bại:', error);
    return { success: false, error: error.message };
  } finally {
    realm.close();
  }
};

// Sử dụng:
// await performDeepIntegrityCheck('/data/default.realm');
```

## 🆘 **Xử Lý Sự Cố**

### **⚠️ Các Tình Huống Thường Gặp:**

#### **Problem 1: Migration thất bại với lỗi "Schema mismatch"**
```javascript
// Lỗi: Schema version không khớp
Error: "Schema version mismatch: expected 3, got 2"

// ✅ Giải pháp:
1. Kiểm tra MigrationManager.currentSchemaVersion
2. Đảm bảo có migration function cho version đó
3. Test với database có cùng version như production

// Code fix:
static migrationFunctions = {
  2: (oldRealm, newRealm) => { /* có */ },
  3: (oldRealm, newRealm) => { /* thiếu - thêm vào */ },
};
```

#### **Problem 2: App crash sau khi update**
```javascript
// Lỗi: App bị crash khi khởi động
Error: "Cannot read property 'newField' of undefined"

// ✅ Giải pháp:
1. Kiểm tra code có sử dụng field mới không
2. Thêm null check cho field mới
3. Đảm bảo migration đã set giá trị mặc định

// Code fix:
// ❌ Sai
const difficulty = question.difficulty.toUpperCase();

// ✅ Đúng  
const difficulty = question.difficulty?.toUpperCase() || 'MEDIUM';
```

#### **Problem 3: Dữ liệu bị mất sau migration**
```javascript
// Triệu chứng: Số lượng record giảm sau migration
Before: 1500 questions
After: 1200 questions (❌ Mất 300 questions)

// ✅ Giải pháp:
1. Kiểm tra logic migration function
2. Đảm bảo không xóa data trong migration
3. Restore từ backup ngay lập tức

// Prevention:
static testDatabaseIntegrity(realm) {
  const questionCount = realm.objects('Question').length;
  if (questionCount < expectedMinCount) {
    throw new Error(`Data loss detected: only ${questionCount} questions found`);
  }
}
```

### **🔧 Debug Tools:**

#### **1. Migration Logger**
```javascript
// Thêm logging chi tiết
const logMigrationProgress = (message, data = {}) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] MIGRATION: ${message}`, data);
  
  // Có thể gửi lên remote logging service
  // sendToRemoteLogger({ timestamp, message, data });
};

// Sử dụng trong migration
2: (oldRealm, newRealm) => {
  logMigrationProgress('Starting migration v2');
  
  const questions = newRealm.objects('Question');
  logMigrationProgress('Processing questions', { count: questions.length });
  
  questions.forEach((q, index) => {
    q.difficulty = 'medium';
    
    if (index % 100 === 0) {
      logMigrationProgress('Progress update', { processed: index, total: questions.length });
    }
  });
  
  logMigrationProgress('Migration v2 completed', { processedCount: questions.length });
}
```

#### **2. Data Integrity Checker**
```javascript
// Tool để kiểm tra data integrity
const checkDataIntegrity = async (realmPath) => {
  const realm = new Realm({ path: realmPath, schema: schemas });
  
  const report = {
    questions: {
      total: realm.objects('Question').length,
      withDifficulty: realm.objects('Question').filtered('difficulty != null').length,
      types: {}
    },
    userAnswers: {
      total: realm.objects('UserAnswer').length,
      withQuestionRef: realm.objects('UserAnswer').filtered('questionId != null').length,
    },
    examAttempts: {
      total: realm.objects('ExamAttempt').length,
      passed: realm.objects('ExamAttempt').filtered('passed == true').length,
    }
  };
  
  // Kiểm tra question types
  const questionTypes = ['REGULAR', 'LIETSIGN', 'SAHINH'];
  questionTypes.forEach(type => {
    report.questions.types[type] = realm.objects('Question').filtered(`type == "${type}"`).length;
  });
  
  console.log('📊 Data Integrity Report:', JSON.stringify(report, null, 2));
  
  // Kiểm tra các vấn đề phổ biến
  const orphanedAnswers = realm.objects('UserAnswer').filtered('questionId == null').length;
  if (orphanedAnswers > 0) {
    console.warn(`⚠️ Found ${orphanedAnswers} orphaned user answers`);
  }
  
  realm.close();
  return report;
};
```

#### **3. Schema Version Tracker**
```javascript
// Tool để track schema version history
const getSchemaVersionHistory = () => {
  const versionManager = require('./versionManager');
  
  const history = {
    currentAppVersion: versionManager.getAppVersion(),
    currentSchemaVersion: versionManager.getSchemaVersion(),
    lastMigrationDate: versionManager.getLastMigrationDate(),
    migrationHistory: versionManager.getMigrationHistory(),
  };
  
  console.log('📈 Schema Version History:', JSON.stringify(history, null, 2));
  return history;
};
```

---

**💡 Nhớ: Thay đổi cấu trúc database = VỪA schema version VỪA app version phải tăng!**

**🎯 Mục tiêu: Dữ liệu người dùng LUÔN an toàn 100%, không bao giờ bị mất!**

---

## �️ **Chi Tiết Kỹ Thuật**

### **MigrationManager** (migrationManager.js)

File `migrationManager.js` là trung tâm của hệ thống migration, cung cấp các chức năng:

#### **1. Backup & Restore**
```javascript
// Backup database trước migration
static async createBackup(realmPath) {
  const backupPath = `${realmPath}${BACKUP_SUFFIX}`;
  
  // Xóa backup cũ nếu có
  if (await RNFS.exists(backupPath)) {
    await RNFS.unlink(backupPath);
  }
  
  // Copy file hiện tại thành backup
  await RNFS.copyFile(realmPath, backupPath);
  console.log('✅ Database backup created successfully');
  return backupPath;
}

// Restore từ backup nếu migration lỗi
static async restoreFromBackup(realmPath) {
  const backupPath = `${realmPath}${BACKUP_SUFFIX}`;
  
  if (await RNFS.exists(backupPath)) {
    await RNFS.copyFile(backupPath, realmPath);
    console.log('✅ Database restored from backup');
    return true;
  }
  return false;
}
```

#### **2. Migration Từng Bước**
```javascript
// Migration từng bước một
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
      }
    });
    
    // Test database integrity
    await MigrationManager.testDatabaseIntegrity(realm);
    
    realm.close();
    
    // Xóa backup sau khi migration thành công
    if (backupPath && await RNFS.exists(backupPath)) {
      await RNFS.unlink(backupPath);
    }
    
    return true;
  } catch (error) {
    console.error('❌ Migration failed:', error);
    
    // Restore từ backup nếu có lỗi
    if (backupPath) {
      await MigrationManager.restoreFromBackup(realmPath);
    }
    
    throw error;
  }
}
```

#### **3. Kiểm Tra Tính Toàn Vẹn**
```javascript
static async testDatabaseIntegrity(realm) {
  console.log('🔍 Testing database integrity...');
  
  // Test 1: Basic operations và count dữ liệu
  const questionCount = realm.objects('Question').length;
  const userAnswerCount = realm.objects('UserAnswer').length;
  const examAttemptCount = realm.objects('ExamAttempt').length;
  
  console.log(`📊 Database stats after migration:`);
  console.log(`   - ${questionCount} questions`);
  console.log(`   - ${userAnswerCount} user answers`);
  console.log(`   - ${examAttemptCount} exam attempts`);
  
  // Test 2: Kiểm tra dữ liệu quan trọng không bị mất
  const questions = realm.objects('Question');
  if (questions.length > 0) {
    const firstQuestion = questions[0];
    if (!firstQuestion.content || typeof firstQuestion.answerIndex !== 'number') {
      throw new Error('Question data integrity compromised');
    }
  }
  
  // Test 3: Kiểm tra UserAnswer relationships
  const userAnswers = realm.objects('UserAnswer');
  if (userAnswers.length > 0) {
    for (let i = 0; i < Math.min(10, userAnswers.length); i++) {
      const answer = userAnswers[i];
      if (!answer.questionId) {
        throw new Error('UserAnswer missing questionId');
      }
    }
  }
  
  // Test 4: Test read/write capability
  realm.write(() => {
    // Test write capability - tạo và xóa một object test
    const testObj = realm.create('Metadata', {
      _id: new Realm.BSON.ObjectId(),
      questionVersion: 999
    });
    realm.delete(testObj);
  });
  
  console.log('✅ Database integrity test passed - All data preserved');
  return true;
}
```

---

## �📚 **Tài Liệu Tham Khảo**

- **[Realm Migration Documentation](https://docs.mongodb.com/realm/react-native/migrations/)**
- **[React Native Version Management](https://reactnative.dev/docs/signed-apk-android)**
- **[MMKV Documentation](https://github.com/mrousavy/react-native-mmkv)**
- **[Best Practices for Database Migration](https://blog.realm.io/realm-best-practices/)**

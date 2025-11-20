# Hướng dẫn Migration

## Cấu trúc

```
src/realm/migrations/
├── index.js          # Export tất cả migrations
├── v2.example.js     # Example migration
├── v2.js             # Migration lên version 2
├── v3.js             # Migration lên version 3
└── ...
```

## Cách tạo migration mới

### Bước 1: Tạo file migration

Tạo file mới trong `src/realm/migrations/` với tên `v{số_version}.js`

Ví dụ: `v2.js`, `v3.js`, etc.

```javascript
/**
 * Migration Version 2
 * 
 * Mô tả: Thêm trường difficulty vào Question
 * Ngày tạo: 2025-01-20
 * 
 * Thay đổi:
 * - Thêm trường difficulty (string, default: 'medium')
 */

export default function migrateToV2(oldRealm, newRealm) {
  console.log('🔄 Migrating to version 2');
  
  const questions = newRealm.objects('Question');
  
  for (let q of questions) {
    q.difficulty = 'medium'; // Set giá trị mặc định
  }
  
  console.log(`✅ Updated ${questions.length} questions`);
}
```

### Bước 2: Export trong index.js

Thêm export vào `src/realm/migrations/index.js`:

```javascript
export { default as v2 } from './v2';
export { default as v3 } from './v3';
```

### Bước 3: Update schema version

Trong `src/realm/migrationManager.js`:

```javascript
export class MigrationManager {
  static currentSchemaVersion = 2; // Tăng lên
  // ...
}
```

### Bước 4: Update schema definition

Trong `src/realm/schema.js`, thêm trường mới:

```javascript
export class Question extends Realm.Object {
  static schema = {
    name: 'Question',
    properties: {
      // ... existing fields
      difficulty: { type: 'string', default: 'medium' }, // NEW
    },
  };
}
```

## Ví dụ Migration phổ biến

### 1. Thêm trường mới

```javascript
export default function migrateToV2(oldRealm, newRealm) {
  const objects = newRealm.objects('TableName');
  for (let obj of objects) {
    obj.newField = 'default value';
  }
}
```

### 2. Đổi tên trường

```javascript
export default function migrateToV3(oldRealm, newRealm) {
  const oldObjects = oldRealm.objects('TableName');
  const newObjects = newRealm.objects('TableName');
  
  for (let i = 0; i < oldObjects.length; i++) {
    newObjects[i].newName = oldObjects[i].oldName;
  }
}
```

### 3. Update dữ liệu từ bundled realm

```javascript
import RNFS from 'react-native-fs';
import Realm from 'realm';

export default function migrateToV4(oldRealm, newRealm) {
  // Đường dẫn đến bundled realm mới
  const bundledPath = Realm.defaultPath.replace('data.realm', 'bundled.realm');
  
  // Mở bundled realm
  const bundledRealm = new Realm({
    path: bundledPath,
    schema: newRealm.schema,
    schemaVersion: newRealm.schemaVersion,
    readOnly: true,
  });
  
  try {
    const bundledQuestions = bundledRealm.objects('Question');
    const localQuestions = newRealm.objects('Question');
    
    // Update chỉ nội dung câu hỏi, GIỮ user data
    for (let i = 0; i < localQuestions.length; i++) {
      const bundled = bundledQuestions.filtered(`id == ${localQuestions[i].id}`)[0];
      if (bundled) {
        localQuestions[i].content = bundled.content;
        localQuestions[i].option1 = bundled.option1;
        localQuestions[i].option2 = bundled.option2;
        localQuestions[i].option3 = bundled.option3;
        localQuestions[i].option4 = bundled.option4;
        localQuestions[i].answerIndex = bundled.answerIndex;
      }
    }
    
    console.log(`✅ Updated ${localQuestions.length} questions from bundled realm`);
  } finally {
    bundledRealm.close();
  }
}
```

## Checklist khi deploy

- [ ] Đã tạo file migration mới (`v{n}.js`)
- [ ] Đã export trong `migrations/index.js`
- [ ] Đã tăng `currentSchemaVersion` trong `migrationManager.js`
- [ ] Đã update schema trong `schema.js`
- [ ] Đã test migration trên local
- [ ] Đã test với database có user data
- [ ] Đã verify user data không bị mất
- [ ] Đã update bundled realm file (nếu cần)
  - `ios/data.realm`
  - `android/app/src/main/assets/data.realm`

## Lưu ý quan trọng

⚠️ **KHÔNG BAO GIỜ**:
- Xóa hoặc replace local database trực tiếp
- Skip version (v1 → v3)
- Downgrade version

✅ **LUÔN LUÔN**:
- Test migration với real data trước khi deploy
- Backup tự động được tạo trước khi migration
- Giữ user data khi update question content
- Log rõ ràng trong migration function

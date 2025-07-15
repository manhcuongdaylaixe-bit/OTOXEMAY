# 📱 Hướng Dẫn Build & Deploy Android App lên Google Play Store

## 📋 **Checklist Trước Khi Build**

### 1. **Cập nhật Version**
- [ ] Tăng `versionCode` và `versionName` trong `android/app/build.gradle`
- [ ] Cập nhật `version` trong `package.json` (tùy chọn)
- [ ] Kiểm tra `compileSdkVersion` và `targetSdkVersion`

### 2. **Kiểm tra Database Migration**
- [ ] Nếu có thay đổi schema database → Tăng `MigrationManager.currentSchemaVersion`
- [ ] Test migration với database cũ
- [ ] Cập nhật Schema Version History trong `MIGRATION_GUIDE.md`

### 3. **Test & Quality Check**
- [ ] Test app trên nhiều thiết bị Android khác nhau
- [ ] Kiểm tra performance và memory leaks
- [ ] Test với Android API levels khác nhau
- [ ] Kiểm tra tất cả tính năng hoạt động đúng

---

## 🔢 **Cập Nhật Version Numbers**

### **File: `android/app/build.gradle`**
```gradle
android {
    compileSdkVersion 34
    buildToolsVersion "34.0.0"

    defaultConfig {
        applicationId "com.otoxemay"
        minSdkVersion 21
        targetSdkVersion 34
        versionCode 15        // ← TĂNG LÊN (14 → 15)
        versionName "1.4.0"   // ← TĂNG LÊN (1.3.0 → 1.4.0)
        multiDexEnabled true
    }
    // ...
}
```

### **File: `package.json` (Tùy chọn)**
```json
{
  "name": "OTOXEMAY",
  "version": "1.4.0",  // ← Cập nhật để đồng bộ
  "dependencies": {
    // ...
  }
}
```

### **Version Naming Convention:**
- **Major.Minor.Patch** (ví dụ: 1.4.0)
- **Major**: Thay đổi lớn, breaking changes
- **Minor**: Tính năng mới, cải tiến
- **Patch**: Bug fixes, cải tiến nhỏ

---

## 🏗️ **Build Process**

### **Bước 1: Clean Project**
```bash
cd android
./gradlew clean
cd ..
```

### **Bước 2: Generate Release APK/AAB**

#### **Tạo APK (để test)**
```bash
cd android
./gradlew assembleRelease
```
**File output:** `android/app/build/outputs/apk/release/app-release.apk`

#### **Tạo AAB (để upload Google Play)**
```bash
cd android
./gradlew bundleRelease
```
**File output:** `android/app/build/outputs/bundle/release/app-release.aab`

### **Bước 3: Kiểm tra file được tạo**
```bash
# Kiểm tra APK
ls -la android/app/build/outputs/apk/release/

# Kiểm tra AAB
ls -la android/app/build/outputs/bundle/release/
```

---

## 🔐 **Signing Configuration**

### **File: `android/app/build.gradle`**
```gradle
android {
    // ...existing code...
    
    signingConfigs {
        release {
            if (project.hasProperty('MYAPP_RELEASE_STORE_FILE')) {
                storeFile file(MYAPP_RELEASE_STORE_FILE)
                storePassword MYAPP_RELEASE_STORE_PASSWORD
                keyAlias MYAPP_RELEASE_KEY_ALIAS
                keyPassword MYAPP_RELEASE_KEY_PASSWORD
            }
        }
    }
    
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled enableProguardInReleaseBuilds
            proguardFiles getDefaultProguardFile("proguard-android.txt"), "proguard-rules.pro"
        }
    }
}
```

### **File: `android/gradle.properties`**
```properties
MYAPP_RELEASE_STORE_FILE=otoxemay.keystore
MYAPP_RELEASE_KEY_ALIAS=otoxemay-key-alias
MYAPP_RELEASE_STORE_PASSWORD=your_store_password
MYAPP_RELEASE_KEY_PASSWORD=your_key_password

# Gradle optimizations
org.gradle.jvmargs=-Xmx4096m -XX:MaxPermSize=512m -XX:+HeapDumpOnOutOfMemoryError -Dfile.encoding=UTF-8
org.gradle.parallel=true
org.gradle.configureondemand=true
org.gradle.daemon=true
```

---

## 📦 **Files Cần Chuẩn Bị Cho Google Play**

### **1. App Bundle File**
- **File:** `app-release.aab`
- **Đường dẫn:** `android/app/build/outputs/bundle/release/`
- **Kích thước:** Thường < 150MB

### **2. App Icons & Screenshots**
- **App Icon:** 512x512 px (PNG, không trong suốt)
- **Feature Graphic:** 1024x500 px
- **Screenshots:** 
  - Phone: 16:9 hoặc 9:16, tối thiểu 320px
  - Tablet: Tối thiểu 1080px

### **3. Store Listing Content**
- **App Title:** Tối đa 50 ký tự
- **Short Description:** Tối đa 80 ký tự  
- **Full Description:** Tối đa 4000 ký tự
- **Privacy Policy URL**
- **Contact Email**

---

## 🚀 **Upload lên Google Play Console**

### **Bước 1: Đăng nhập Google Play Console**
1. Truy cập [Google Play Console](https://play.google.com/console)
2. Chọn app "OTOXEMAY"

### **Bước 2: Tạo Release Mới**
1. **Production** → **Create new release**
2. Upload file `app-release.aab`
3. Điền **Release name**: "Version 1.4.0 - Tính năng mới"
4. Điền **Release notes**:

```
Phiên bản 1.4.0 - Cập nhật mới:

🆕 Tính năng mới:
• Thêm gợi ý hình ảnh cho câu hỏi khó
• Cải thiện giao diện câu hỏi
• Tối ưu hiệu suất ứng dụng

🔧 Sửa lỗi:
• Khắc phục lỗi hiển thị trên một số thiết bị
• Cải thiện tốc độ tải dữ liệu
• Sửa lỗi nhỏ khác

📊 Cải tiến:
• Tối ưu cơ sở dữ liệu
• Cải thiện trải nghiệm người dùng
```

### **Bước 3: Review & Publish**
1. **Review release** → Kiểm tra thông tin
2. **Start rollout to Production**
3. Chọn tỷ lệ rollout (khuyến nghị bắt đầu 20% → 50% → 100%)

---

## 📊 **Release Strategy**

### **Staged Rollout (Khuyến nghị)**
1. **20% users** → Theo dõi 24h
2. **50% users** → Theo dõi 48h  
3. **100% users** → Rollout hoàn toàn

### **Monitor sau khi release:**
- **Crash rate** < 2%
- **ANR rate** < 1%
- **User reviews** và rating
- **Download/Install metrics**

---

## 🛠️ **Troubleshooting**

### **Lỗi thường gặp:**

#### **1. "App not signed"**
```bash
# Kiểm tra signing config
./gradlew signingReport
```

#### **2. "Version code already exists"**
- Tăng `versionCode` trong `build.gradle`
- Đảm bảo số lớn hơn version hiện tại trên store

#### **3. "APK size too large"**
```gradle
// Trong android/app/build.gradle
android {
    buildTypes {
        release {
            shrinkResources true
            minifyEnabled true
        }
    }
}
```

#### **4. "Native crash on some devices"**
```gradle
// Thêm splits để hỗ trợ nhiều ABI
android {
    splits {
        abi {
            enable true
            reset()
            include "arm64-v8a", "armeabi-v7a", "x86", "x86_64"
            universalApk true
        }
    }
}
```

---

## 📝 **Checklist Cuối Cùng**

### **Trước khi Submit:**
- [ ] Test APK trên ít nhất 3 thiết bị khác nhau
- [ ] Kiểm tra app hoạt động offline
- [ ] Test quy trình thanh toán (nếu có)
- [ ] Kiểm tra tất cả deeplinks
- [ ] Verify app permissions
- [ ] Test migration database với version cũ

### **Sau khi Submit:**
- [ ] Monitor crash reports trong Console
- [ ] Theo dõi user reviews
- [ ] Chuẩn bị hotfix nếu cần
- [ ] Update internal documentation
- [ ] Thông báo cho team về release mới

---

## 📚 **Tài Liệu Tham Khảo**

- [Google Play Console Help](https://support.google.com/googleplay/android-developer/)
- [Android App Bundle Guide](https://developer.android.com/guide/app-bundle)
- [React Native Release Process](https://reactnative.dev/docs/signed-apk-android)
- [Database Migration Guide](./src/realm/MIGRATION_GUIDE.md)

---

## 📞 **Liên Hệ Hỗ Trợ**

- **Tech Lead:** [Tên] - [Email]
- **DevOps:** [Tên] - [Email]  
- **QA Lead:** [Tên] - [Email]

---

**🎯 Lưu ý quan trọng:** Luôn test kỹ trước khi release và có kế hoạch rollback nếu cần thiết!

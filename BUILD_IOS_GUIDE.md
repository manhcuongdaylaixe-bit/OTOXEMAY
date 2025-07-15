# 🍎 Hướng Dẫn Build & Deploy iOS App lên App Store

## 📋 **Checklist Trước Khi Build**

### 1. **Cập nhật Version**
- [ ] Tăng `CFBundleVersion` và `CFBundleShortVersionString` trong `ios/OTOXEMAY/Info.plist`
- [ ] Cập nhật `version` trong `package.json` (tùy chọn)
- [ ] Kiểm tra `iOS Deployment Target`

### 2. **Kiểm tra Database Migration**
- [ ] Nếu có thay đổi schema database → Tăng `MigrationManager.currentSchemaVersion`
- [ ] Test migration với database cũ
- [ ] Cập nhật Schema Version History trong `MIGRATION_GUIDE.md`

### 3. **Test & Quality Check**
- [ ] Test app trên nhiều thiết bị iOS khác nhau (iPhone, iPad)
- [ ] Kiểm tra performance và memory leaks
- [ ] Test với iOS versions khác nhau (iOS 12+)
- [ ] Kiểm tra tất cả tính năng hoạt động đúng

---

## 🔢 **Cập Nhật Version Numbers**

### **File: `ios/OTOXEMAY/Info.plist`**
```xml
<dict>
    <!-- ...existing keys... -->
    <key>CFBundleShortVersionString</key>
    <string>1.4.0</string>          <!-- ← TĂNG LÊN (1.3.0 → 1.4.0) -->
    <key>CFBundleVersion</key>
    <string>15</string>             <!-- ← TĂNG LÊN (14 → 15) -->
    <key>CFBundleDisplayName</key>
    <string>OTOXEMAY</string>
    <!-- ...existing keys... -->
</dict>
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
- **CFBundleShortVersionString**: Marketing version (1.4.0)
- **CFBundleVersion**: Build number (15, 16, 17...)
- **Major.Minor.Patch** (ví dụ: 1.4.0)

---

## 🛠️ **Cài Đặt & Chuẩn Bị**

### **Requirements:**
- macOS với Xcode 14.0+
- iOS Developer Account ($99/năm)
- Certificate & Provisioning Profiles
- CocoaPods đã cài đặt

### **Cài đặt Dependencies:**
```bash
# Install CocoaPods (nếu chưa có)
sudo gem install cocoapods

# Cài đặt pods
cd ios
pod install
pod update  # Nếu cần update
cd ..
```

---

## 🏗️ **Build Process**

### **Bước 1: Clean Project**
```bash
# Clean React Native
npx react-native start --reset-cache

# Clean iOS
cd ios
xcodebuild clean -workspace OTOXEMAY.xcworkspace -scheme OTOXEMAY
cd ..
```

### **Bước 2: Mở Xcode**
```bash
cd ios
open OTOXEMAY.xcworkspace
```

### **Bước 3: Configure Build Settings trong Xcode**

#### **1. Select Target "OTOXEMAY"**
- **General** → **Identity**
  - Display Name: `OTOXEMAY`
  - Bundle Identifier: `com.otoxemay`
  - Version: `1.4.0`
  - Build: `15`

#### **2. Build Settings**
- **iOS Deployment Target**: `12.0` (minimum)
- **Architectures**: `arm64` (cho device thật)
- **Valid Architectures**: `arm64`

#### **3. Signing & Capabilities**
- **Team**: Chọn Apple Developer Team
- **Provisioning Profile**: Chọn Distribution profile
- **Signing Certificate**: Apple Distribution

### **Bước 4: Archive App**
1. **Product** → **Destination** → **Any iOS Device (arm64)**
2. **Product** → **Archive**
3. Đợi quá trình build hoàn thành (5-15 phút)

---

## 📦 **Upload lên App Store Connect**

### **Bước 1: Organizer Window**
1. Sau khi Archive xong → **Organizer** window sẽ mở
2. Chọn Archive vừa tạo
3. Click **Distribute App**

### **Bước 2: Distribution Method**
1. Chọn **App Store Connect**
2. Click **Next**

### **Bước 3: Distribution Options**
- [x] **Upload** 
- [x] **Include bitcode for iOS content**
- [x] **Upload your app's symbols**
- Click **Next**

### **Bước 4: Re-sign Options**
- Chọn **Automatically manage signing**
- Click **Next**

### **Bước 5: Review & Upload**
1. Review thông tin app
2. Click **Upload**
3. Đợi upload hoàn thành (10-30 phút)

---

## 🍎 **App Store Connect Configuration**

### **Bước 1: Đăng nhập App Store Connect**
1. Truy cập [App Store Connect](https://appstoreconnect.apple.com)
2. Chọn app "OTOXEMAY"

### **Bước 2: Tạo Version Mới**
1. **App Store** → **iOS App** → **OTOXEMAY**
2. **+ Version or Platform** → **iOS**
3. Version Number: `1.4.0`

### **Bước 3: App Information**
```
Name: Ôn Thi Gplx
Subtitle: Ứng dụng ôn thi bằng lái xe
Category: Education
Content Rights: Không có quyền sở hữu nội dung của bên thứ ba
Age Rating: 4+ (phù hợp cho mọi lứa tuổi)
```

### **Bước 4: Version Information**
```
What's New in This Version:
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

### **Bước 5: Screenshots & Media**

#### **iPhone Screenshots (Required)**
- **6.7" Display**: iPhone 14 Pro Max (1290 x 2796)
- **6.1" Display**: iPhone 14 Pro (1179 x 2556)
- **5.5" Display**: iPhone 8 Plus (1242 x 2208)
- **Số lượng**: 3-10 screenshots cho mỗi size

#### **iPad Screenshots (Required nếu support iPad)**
- **12.9" Display**: iPad Pro 12.9" (2048 x 2732)
- **11" Display**: iPad Pro 11" (1668 x 2388)

#### **App Preview Videos (Tùy chọn)**
- **Format**: MP4 hoặc MOV
- **Thời gian**: 15-30 giây
- **Resolution**: 1080p trở lên

### **Bước 6: Build Selection**
1. **Build** → Chọn build vừa upload từ Xcode
2. Chờ build processing hoàn thành (1-24 giờ)

---

## 📱 **App Store Assets Requirements**

### **1. App Icon**
- **Size**: 1024x1024 px
- **Format**: PNG (không alpha channel)
- **File**: `ios/OTOXEMAY/Images.xcassets/AppIcon.appiconset/`

### **2. Screenshots**
```
iPhone 6.7": 1290 x 2796 px
iPhone 6.1": 1179 x 2556 px  
iPhone 5.5": 1242 x 2208 px
iPad 12.9": 2048 x 2732 px
iPad 11": 1668 x 2388 px
```

### **3. App Store Information**
- **Privacy Policy URL**: Required
- **Support URL**: Required
- **Marketing URL**: Optional
- **App Description**: Tối đa 4000 ký tự
- **Keywords**: Tối đa 100 ký tự
- **Promotional Text**: Tối đa 170 ký tự

---

## 🚀 **Submit for Review**

### **Bước 1: Content Rights & Advertising**
- **Does your app contain, display, or access third-party content?**: No
- **Does your app use the Advertising Identifier (IDFA)?**: No (trừ khi có ads)

### **Bước 2: Export Compliance**
- **Is your app designed to use cryptography or does it contain or incorporate cryptography?**: 
  - Yes → Chọn **No, my app is not subject to the EAR**

### **Bước 3: App Review Information**
```
First Name: [Tên]
Last Name: [Họ]
Phone Number: [Số điện thoại]
Email: [Email support]
Demo Account: [Username/Password nếu cần]
Notes: Ứng dụng ôn thi bằng lái xe - không cần tài khoản đặc biệt
```

### **Bước 4: Version Release**
- **Automatically release this version**: Recommended
- **Manually release this version**: Nếu muốn kiểm soát thời gian release

### **Bước 5: Submit**
1. Click **Add for Review**
2. Click **Submit for Review**
3. Đợi Apple review (24-48 giờ)

---

## ⏱️ **Timeline & Status**

### **App Review Timeline:**
- **Waiting for Review**: 0-24 giờ
- **In Review**: 24-48 giờ
- **Processing for App Store**: 1-3 giờ
- **Ready for Sale**: Live trên App Store

### **Status Tracking:**
1. **Prepare for Submission**
2. **Waiting for Review** 
3. **In Review**
4. **Pending Developer Release** (nếu chọn manual)
5. **Ready for Sale**

---

## 🛠️ **Troubleshooting**

### **Lỗi thường gặp:**

#### **1. "Archive failed"**
```bash
# Clean derived data
rm -rf ~/Library/Developer/Xcode/DerivedData

# Update pods
cd ios
pod deintegrate
pod install
```

#### **2. "Code signing error"**
- Kiểm tra Developer Account membership
- Renew certificates trong Developer Portal
- Refresh provisioning profiles

#### **3. "Missing compliance"**
- Thêm export compliance trong Info.plist:
```xml
<key>ITSAppUsesNonExemptEncryption</key>
<false/>
```

#### **4. "Invalid binary"**
```bash
# Kiểm tra supported architectures
lipo -info ios/build/Build/Products/Release-iphoneos/OTOXEMAY.app/OTOXEMAY

# Build với proper architecture
xcodebuild -workspace OTOXEMAY.xcworkspace -scheme OTOXEMAY -configuration Release -destination generic/platform=iOS
```

#### **5. "App rejected - Metadata"**
- Kiểm tra screenshots phù hợp với app content
- Đảm bảo description không vi phạm guidelines
- Keywords không spam hoặc không liên quan

---

## 📊 **Post-Release Monitoring**

### **App Store Connect Analytics:**
- **Downloads**: Số lượt tải
- **Crashes**: Crash rate < 5%
- **Energy Impact**: Battery usage
- **Launch Time**: App launch performance

### **TestFlight Beta Testing:**
```bash
# Upload beta build
1. Archive app như bình thường
2. Distribute → TestFlight
3. Add external testers
4. Collect feedback trước khi release chính thức
```

---

## 📝 **Checklist Cuối Cùng**

### **Trước khi Submit:**
- [ ] Test app trên iPhone và iPad
- [ ] Test với iOS versions khác nhau
- [ ] Kiểm tra app hoạt động offline
- [ ] Test deep links và notifications
- [ ] Verify app permissions và privacy
- [ ] Screenshots chất lượng cao
- [ ] App description và keywords tối ưu

### **Sau khi Submit:**
- [ ] Monitor review status hàng ngày
- [ ] Respond to reviewer questions nhanh chóng
- [ ] Prepare assets cho App Store optimization
- [ ] Plan marketing campaign post-launch
- [ ] Monitor crash reports và user feedback

---

## 🎯 **App Store Optimization (ASO)**

### **Keywords Strategy:**
```
Primary: ôn thi, bằng lái xe, gplx
Secondary: thi bằng lái, học lái xe, câu hỏi lái xe
Long-tail: ôn thi bằng lái xe ô tô, thi thử gplx
```

### **Description Template:**
```
🚗 Ôn Thi GPLX - Ứng dụng #1 cho việc ôn thi bằng lái xe

✨ TÍNH NĂNG NỔI BẬT:
• 600+ câu hỏi mới nhất theo quy định
• Thi thử với điều kiện thực tế
• Giải thích chi tiết cho từng câu hỏi
• Theo dõi tiến độ học tập
• Hoạt động offline 100%

📚 NỘI DUNG CHÍNH:
• Lý thuyết đầy đủ theo chương trình
• Biển báo giao thông
• Tình huống thực tế
• Câu hỏi điểm liệt

🎯 PHÙ HỢP CHO:
• Học viên chuẩn bị thi GPLX hạng B1, B2
• Ôn tập kiến thức giao thông
• Lái xe muốn củng cố kiến thức

Tải ngay để bắt đầu hành trình học lái xe của bạn!
```

---

## 📚 **Tài Liệu Tham Khảo**

- [App Store Connect Help](https://help.apple.com/app-store-connect/)
- [iOS App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- [React Native iOS Guide](https://reactnative.dev/docs/running-on-device)
- [Database Migration Guide](./src/realm/MIGRATION_GUIDE.md)

---

## 📞 **Liên Hệ Hỗ Trợ**

- **iOS Developer:** [Tên] - [Email]
- **App Store Manager:** [Tên] - [Email]  
- **QA Lead:** [Tên] - [Email]

---

**🍎 Lưu ý quan trọng:** 
- Apple review thường strict hơn Google Play
- Chuẩn bị sẵn plan B nếu bị reject
- Luôn test kỹ trước khi submit
- Follow Apple Guidelines chặt chẽ để tránh bị từ chối!

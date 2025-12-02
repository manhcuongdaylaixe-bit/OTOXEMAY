# OTOXEMAY Backend API Documentation

> Base URL: `https://asia-southeast1-<project-id>.cloudfunctions.net/api`

## 📋 Mục lục

- [Authentication](#authentication)
- [Users](#users)
- [Notifications](#notifications)
- [Admin](#admin)

---

## 🔐 Authentication

### Register
Đăng ký tài khoản mới.

```
POST /auth/register
```

**Headers:**
```
Content-Type: application/json
```

**Body:**
```json
{
  "name": "Nguyễn Văn A",
  "phone": "0901234567",
  "password": "123456",
  "role": "student",
  "yearOfBirth": 1990,       // Bắt buộc nếu role = teacher
  "teachingArea": "Toán học" // Bắt buộc nếu role = teacher
}
```

**Roles:** `student`, `teacher`, `admin`

**Response (201):**
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "user": {
      "_id": "uuid",
      "name": "Nguyễn Văn A",
      "phone": "0901234567",
      "role": "student",
      "status": "active",
      "createdAt": "2025-12-01T00:00:00.000Z"
    }
  }
}
```

> ⚠️ **Lưu ý:** Nếu `role = teacher`, status sẽ là `pending` và cần admin duyệt trước khi login được.

---

### Login
Đăng nhập.

```
POST /auth/login
```

**Body:**
```json
{
  "phone": "0901234567",
  "password": "123456"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "uuid",
      "name": "Nguyễn Văn A",
      "phone": "0901234567",
      "role": "student",
      "status": "active"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Error Response (403):**
```json
{
  "error": "Account is pending approval",
  "message": "Your account is awaiting admin approval. Please try again later."
}
```

---

### Get Current User
Lấy thông tin user đang đăng nhập.

```
GET /auth/me
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "uuid",
    "name": "Nguyễn Văn A",
    "phone": "0901234567",
    "role": "student",
    "status": "active"
  }
}
```

---

### Update FCM Token
Cập nhật FCM token để nhận push notification (gọi sau khi login).

```
PUT /auth/fcm-token
```

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body:**
```json
{
  "fcmToken": "dK8sJ2kL9..."
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "FCM token updated successfully"
}
```

---

### Remove FCM Token
Xóa FCM token (gọi khi logout).

```
DELETE /auth/fcm-token
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "FCM token removed successfully"
}
```

---

## 👤 Users

> ⚠️ Tất cả endpoints yêu cầu `Authorization: Bearer <token>`

### Get All Users
Lấy danh sách users (chỉ admin).

```
GET /users?page=1&limit=10&role=student&status=active
```

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Trang hiện tại (default: 1) |
| limit | number | Số lượng mỗi trang (default: 10) |
| role | string | Filter theo role |
| status | string | Filter theo status |

**Response (200):**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "pages": 5
  }
}
```

---

### Get User by ID

```
GET /users/:id
```

---

### Update User

```
PUT /users/:id
```

**Body:**
```json
{
  "name": "Tên mới",
  "avatar": "https://..."
}
```

---

### Delete User

```
DELETE /users/:id
```

---

## 🔔 Notifications

> ⚠️ Tất cả endpoints yêu cầu `Authorization: Bearer <token>`

### Get My Notifications
Lấy danh sách notification của user đang đăng nhập.

```
GET /notifications?page=1&limit=20
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "uuid",
      "userId": "user-uuid",
      "title": "Tài khoản đã được duyệt",
      "message": "Chúc mừng! Tài khoản giáo viên của bạn đã được phê duyệt.",
      "type": "success",
      "isRead": false,
      "createdAt": "2025-12-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 5,
    "pages": 1
  }
}
```

---

### Get Unread Count
Đếm số notification chưa đọc.

```
GET /notifications/unread/count
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "unreadCount": 3
  }
}
```

---

### Mark as Read
Đánh dấu notification đã đọc.

```
PUT /notifications/:id/read
```

**Response (200):**
```json
{
  "success": true,
  "message": "Notification marked as read",
  "data": { ... }
}
```

---

### Mark All as Read
Đánh dấu tất cả notification đã đọc.

```
PUT /notifications/read-all
```

---

### Delete Notification

```
DELETE /notifications/:id
```

---

## 👑 Admin

> ⚠️ Tất cả endpoints yêu cầu:
> - `Authorization: Bearer <token>`
> - User phải có `role: admin`

### Get Pending Teachers
Lấy danh sách giáo viên đang chờ duyệt.

```
GET /admin/pending-teachers?page=1&limit=10
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "uuid",
      "name": "Nguyễn Văn B",
      "phone": "0912345678",
      "role": "teacher",
      "status": "pending",
      "yearOfBirth": 1985,
      "teachingArea": "Vật lý",
      "createdAt": "2025-12-01T00:00:00.000Z"
    }
  ],
  "pagination": { ... }
}
```

---

### Approve Teacher
Duyệt tài khoản giáo viên.

```
POST /admin/approve-teacher/:userId
```

**Response (200):**
```json
{
  "success": true,
  "message": "Teacher approved successfully",
  "data": {
    "_id": "uuid",
    "name": "Nguyễn Văn B",
    "status": "active"
  }
}
```

> ✅ Hệ thống tự động:
> - Tạo notification trong DB
> - Gửi push notification đến mobile

---

### Reject Teacher
Từ chối tài khoản giáo viên.

```
POST /admin/reject-teacher/:userId
```

**Body (optional):**
```json
{
  "reason": "Thông tin không hợp lệ"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Teacher rejected successfully",
  "data": {
    "_id": "uuid",
    "name": "Nguyễn Văn B",
    "status": "inactive"
  }
}
```

---

### Get All Users (Admin)

```
GET /admin/users?role=teacher&status=active&page=1&limit=10
```

---

### Update User Status

```
PUT /admin/users/:userId/status
```

**Body:**
```json
{
  "status": "active"
}
```

**Valid statuses:** `active`, `inactive`, `pending`

---

### Send Notification
Gửi notification đến user hoặc tất cả users.

```
POST /admin/send-notification
```

**Body:**
```json
{
  "userId": "uuid",        // Optional - nếu không có thì gửi cho tất cả
  "title": "Thông báo",
  "message": "Nội dung thông báo",
  "type": "info"           // info, warning, success, error
}
```

---

### Get Statistics

```
GET /admin/stats
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalUsers": 100,
    "activeUsers": 85,
    "pendingTeachers": 5,
    "byRole": {
      "students": 80,
      "teachers": 18,
      "admins": 2
    }
  }
}
```

---

## 🔄 Flow xử lý Teacher Registration

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Teacher đăng ký                                          │
│    POST /auth/register { role: "teacher", ... }             │
│    → status = "pending"                                     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Teacher thử login                                        │
│    POST /auth/login                                         │
│    → Error 403: "Account is pending approval"               │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Admin xem danh sách chờ duyệt                            │
│    GET /admin/pending-teachers                              │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. Admin duyệt                                              │
│    POST /admin/approve-teacher/:userId                      │
│    → status = "active"                                      │
│    → Tạo notification + Push notification                   │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. Teacher nhận push notification trên mobile               │
│    → Mở app và login thành công                             │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 6. Sau khi login, gọi để đăng ký FCM token                  │
│    PUT /auth/fcm-token { fcmToken: "..." }                  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 7. Xem notifications trong app                              │
│    GET /notifications                                       │
│    GET /notifications/unread/count                          │
└─────────────────────────────────────────────────────────────┘
```

---

## 📱 React Native Integration

### Sau khi Login thành công:
```javascript
// 1. Lưu token
await AsyncStorage.setItem('authToken', data.token);

// 2. Đăng ký FCM token
const fcmToken = await messaging().getToken();
await fetch(`${API_URL}/auth/fcm-token`, {
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${data.token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ fcmToken }),
});
```

### Khi Logout:
```javascript
// 1. Xóa FCM token trên server
await fetch(`${API_URL}/auth/fcm-token`, {
  method: 'DELETE',
  headers: { 'Authorization': `Bearer ${token}` },
});

// 2. Clear local storage
await AsyncStorage.clear();
```

---

## ❌ Error Responses

| Status | Meaning |
|--------|---------|
| 400 | Bad Request - Thiếu field hoặc validation fail |
| 401 | Unauthorized - Token không hợp lệ |
| 403 | Forbidden - Không có quyền truy cập |
| 404 | Not Found - Resource không tồn tại |
| 409 | Conflict - Dữ liệu đã tồn tại (phone) |
| 500 | Internal Error - Lỗi server |

**Error Format:**
```json
{
  "error": "Error message",
  "message": "Detailed description"
}
```

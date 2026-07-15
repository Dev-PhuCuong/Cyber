# URD - Thông tin cá nhân người dùng (Profile)

## 1. Tổng quan & Đối tượng sử dụng
*   **Mã màn hình:** `profile`
*   **Mô tả:** Màn hình cá nhân hóa hiển thị chi tiết tài khoản hiện hành đang đăng nhập hệ thống, danh sách lịch sử đăng nhập để tự giám sát bảo mật cá nhân và cho phép tự thay đổi mật khẩu.
*   **Đối tượng sử dụng:** Tất cả vai trò người dùng hệ thống.

---

## 2. Yêu cầu Nghiệp vụ (Functional Requirements)
*   **Hiển thị Hồ sơ Tài khoản:**
    *   Hiển thị thông tin bao gồm: Mã người dùng (UID), Tên tài khoản, Họ và tên, Email liên lạc, Vai trò phân quyền trong hệ thống.
*   **Nhật ký hoạt động bảo mật cá nhân (Session Logs):**
    *   Bảng hiển thị danh sách các lần đăng nhập gần đây nhất của tài khoản này kèm theo thông số: Địa chỉ IP đăng nhập, Trình duyệt / Thiết bị truy cập, và Thời gian chi tiết.
*   **Tự thay đổi mật khẩu (Change Password):**
    *   Người dùng có thể chủ động cập nhật mật khẩu mới thông qua việc cung cấp: `Mật khẩu hiện tại`, `Mật khẩu mới`, và `Xác nhận mật khẩu mới`.
    *   Mật khẩu mới không được trùng mật khẩu cũ và hai ô nhập mật khẩu mới phải khớp nhau hoàn toàn.

---

## 3. Yêu cầu Phi chức năng (Non-functional Requirements)
*   **An ninh thông tin:**
    *   Mật khẩu hiện tại phải được kiểm tra xác thực trước khi cập nhật dữ liệu.
    *   Mã hóa và băm mật khẩu mới bằng giải thuật băm một chiều an toàn (ví dụ: bcrypt, argon2) phía Server.

---

## 4. Đặc tả API hỗ trợ Backend (API Specification)

### 4.1. Lấy thông tin tài khoản hiện hành (Get Current User Profile)
*   **Endpoint:** `GET /api/profile`
*   **Mô tả:** Lấy thông tin cá nhân của tài khoản đang đính kèm Token trong Header.

#### Response (HTTP 200 OK)
```json
{
  "id": "USR-001",
  "username": "admin_super",
  "fullName": "Nguyễn Hoàng Long",
  "email": "long.nh@cyber-infra.io",
  "role": "SUPERADMIN",
  "status": "ACTIVE",
  "lastLogin": "Vừa xong"
}
```

### 4.2. Lấy danh sách lịch sử đăng nhập cá nhân (Get User Session History)
*   **Endpoint:** `GET /api/profile/login-history`
*   **Mô tả:** Trả về danh sách log đăng nhập phục vụ giám sát an toàn thông tin cá nhân.

#### Response (HTTP 200 OK)
```json
[
  {
    "timestamp": "2026-07-14 18:30:00",
    "ip": "14.226.42.99",
    "device": "Chrome v126 - Windows 11",
    "status": "SUCCESS"
  },
  {
    "timestamp": "2026-07-12 09:15:22",
    "ip": "115.79.22.14",
    "device": "Safari - macOS Sequoia",
    "status": "SUCCESS"
  }
]
```

### 4.3. Đổi mật khẩu cá nhân (Change Password)
*   **Endpoint:** `POST /api/profile/change-password`
*   **Mô tả:** Cập nhật mật khẩu cá nhân.

#### Request Payload
```json
{
  "currentPassword": "OldHashedPassword123!",
  "newPassword": "NewSuperStrongPassword999!",
  "confirmPassword": "NewSuperStrongPassword999!"
}
```

#### Response (Thành công - HTTP 200 OK)
```json
{
  "success": true,
  "message": "Đổi mật khẩu thành công. Vui lòng ghi nhớ mật khẩu mới cho các phiên đăng nhập tiếp theo!"
}
```

#### Response (Lỗi sai mật khẩu cũ - HTTP 400 Bad Request)
```json
{
  "success": false,
  "errorCode": "INCORRECT_CURRENT_PASSWORD",
  "message": "Mật khẩu hiện tại không chính xác!"
}
```

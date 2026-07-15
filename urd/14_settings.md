# URD - Cấu hình Hệ thống (Settings)

## 1. Tổng quan & Đối tượng sử dụng
*   **Mã màn hình:** `settings`
*   **Mô tả:** Nơi lưu trữ, cấu hình các biến môi trường, thông số phân bổ tài nguyên phần cứng mặc định, máy chủ tên miền NameServer toàn hệ thống, và chu kỳ sao lưu dữ liệu tự động.
*   **Đối tượng sử dụng:** Super Admin, Admin.

---

## 2. Yêu cầu Nghiệp vụ (Functional Requirements)
*   **Cấu hình DNS NameServer hệ thống:**
    *   Cho phép thiết lập dải IP NameServer mặc định (ví dụ: Primary NS `8.8.8.8`, Secondary NS `1.1.1.1`) gán tự động khi thiết lập phân dải DNS hoặc đăng ký IP tĩnh cho máy chủ mới.
*   **Cấu hình chu kỳ Sao lưu và Khôi phục (Backup Settings):**
    *   Thiết lập số ngày duy trì bản sao lưu hệ thống (Backup retention days).
    *   Bật/Tắt chế độ tự động sao lưu định kỳ lúc 0 giờ hàng ngày.
*   **Thiết lập Bảo mật toàn hệ thống:**
    *   Thời gian hết hạn của mã JWT Token (Session Expiry Duration) tính bằng giờ hoặc phút.
    *   Số lần đăng nhập sai tối đa cho phép trước khi tự động khóa tài khoản (Max login attempts).
*   **Hành động lưu cấu hình (Save configurations):**
    *   Ghi nhận thay đổi tức thời xuống tệp config hoặc database và áp dụng cấu hình mới trên toàn bộ hệ thống ngay lập tức.

---

## 3. Yêu cầu Phi chức năng (Non-functional Requirements)
*   **Kiểm tra và ràng buộc dữ liệu:**
    *   IP DNS phải tuân thủ đúng cấu trúc địa chỉ IPv4 hoặc IPv6 hợp lệ.
    *   Thời gian lưu trữ sao lưu và số lần thử đăng nhập phải là số nguyên dương lớn hơn 0.

---

## 4. Đặc tả API hỗ trợ Backend (API Specification)

### 4.1. Lấy toàn bộ cấu hình hệ thống (Get System Settings)
*   **Endpoint:** `GET /api/settings`
*   **Mô tả:** Trả về toàn bộ các tham số cấu hình toàn cục đang chạy của hạ tầng CyberInfra.

#### Response (HTTP 200 OK)
```json
{
  "primaryDns": "8.8.8.8",
  "secondaryDns": "1.1.1.1",
  "backupRetentionDays": 30,
  "autoBackupEnabled": true,
  "sessionExpiryMinutes": 120,
  "maxLoginAttempts": 5,
  "alertNotificationEmail": "noc-team@cyber-infra.io"
}
```

### 4.2. Cập nhật cấu hình hệ thống (Update System Settings)
*   **Endpoint:** `PUT /api/settings`
*   **Mô tả:** Ghi đè các tham số cấu hình hệ thống mới.

#### Request Payload
```json
{
  "primaryDns": "8.8.8.8",
  "secondaryDns": "1.1.1.1",
  "backupRetentionDays": 45,
  "autoBackupEnabled": true,
  "sessionExpiryMinutes": 60,
  "maxLoginAttempts": 5,
  "alertNotificationEmail": "noc-team@cyber-infra.io"
}
```

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Các tham số cấu hình hệ thống đã được cập nhật thành công.",
  "data": {
    "primaryDns": "8.8.8.8",
    "secondaryDns": "1.1.1.1",
    "backupRetentionDays": 45,
    "autoBackupEnabled": true,
    "sessionExpiryMinutes": 60,
    "maxLoginAttempts": 5,
    "alertNotificationEmail": "noc-team@cyber-infra.io"
  }
}
```

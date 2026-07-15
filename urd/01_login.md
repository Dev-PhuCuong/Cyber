# URD - Màn hình Đăng nhập Hệ thống (Login Screen)

## 1. Tổng quan & Đối tượng sử dụng
*   **Mã màn hình:** `login`
*   **Mô tả:** Cổng xác thực an toàn dành cho quản trị viên và kỹ thuật viên vận hành để truy cập vào hệ quản trị CyberInfra.
*   **Đối tượng sử dụng:** Super Admin, Admin, Operator, Technician.

---

## 2. Yêu cầu Nghiệp vụ (Functional Requirements)
*   **Xác thực thông thường:**
    *   Người dùng đăng nhập bằng `username` và `password`.
    *   Mật khẩu phải được che đi mặc định, hỗ trợ nút ẩn/hiển thị mật khẩu.
    *   Khi nhấn "Đăng nhập", thực hiện kiểm tra thông tin tài khoản.
*   **Xác thực nâng cao & Kiểm tra trạng thái:**
    *   Nếu tài khoản bị khóa (`status` là `BLOCKED` hoặc `SUSPENDED`), hệ thống phải từ chối truy cập và báo lỗi: `"Tài khoản này hiện đang tạm thời bị khóa hoặc vô hiệu hóa truy cập!"`.
    *   Nếu tài khoản không tồn tại, báo lỗi: `"Tài khoản không tồn tại trên hệ thống!"`.
*   **Đăng nhập nhanh (Quick Access Profile - Chế độ Demo):**
    *   Hiển thị danh sách các tài khoản vận hành có sẵn dưới dạng card truy cập nhanh.
    *   Người dùng có thể nhấp chuột trực tiếp vào tài khoản mong muốn để đăng nhập nhanh mà không cần nhập mật khẩu.
*   **Ghi nhớ phiên đăng nhập:**
    *   Cho phép tích chọn "Ghi nhớ phiên đăng nhập" để lưu thông tin phiên (ví dụ: Token/User profile) vào LocalStorage hoặc Cookie an toàn.
*   **Đổi chủ đề (Theme Toggle):**
    *   Cho phép chuyển chế độ Sáng/Tối trực tiếp tại màn hình này.

---

## 3. Yêu cầu Phi chức năng (Non-functional Requirements)
*   **Bảo mật:**
    *   Thông tin mật khẩu phải được băm (hash) trước khi lưu trữ và truyền tải.
    *   Tự động khóa tài khoản tạm thời nếu đăng nhập sai quá 5 lần liên tiếp.
*   **Hiệu năng:**
    *   Thời gian phản hồi API xác thực dưới 500ms.

---

## 4. Đặc tả API hỗ trợ Backend (API Specification)

### 4.1. Đăng nhập hệ thống (Standard Login)
*   **Endpoint:** `POST /api/auth/login`
*   **Mô tả:** Thực hiện xác thực thông tin tài khoản của người dùng.

#### Request Payload
```json
{
  "username": "admin_super",
  "password": "hashed_password_or_plain"
}
```

#### Response (Thành công - HTTP 200 OK)
```json
{
  "success": true,
  "message": "Xác thực thành công.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IlVTUi0wMDEiLCJ1c2VybmFtZSI6ImFkbWluX3N1cGVyIiwiZnVsbE5hbWUiOiLOZ3V54buFbiBIb8OgbmcgTG9uZyIsImVtYWlsIjoibG9uZy5uaEBjeWJlci1pbmZyYS5pbyIsInJvbGUiOiJTVVBFUkFETUlOIiwic3RhdHVzIjoiQUNUSVZFIiwibGFzdExvZ2luIjoiVsO5YSB4b25nIn0",
  "user": {
    "id": "USR-001",
    "username": "admin_super",
    "fullName": "Nguyễn Hoàng Long",
    "email": "long.nh@cyber-infra.io",
    "role": "SUPERADMIN",
    "status": "ACTIVE",
    "lastLogin": "Vừa xong"
  }
}
```

#### Response (Thất bại do sai thông tin - HTTP 401 Unauthorized)
```json
{
  "success": false,
  "errorCode": "INVALID_CREDENTIALS",
  "message": "Tài khoản hoặc mật khẩu không chính xác!"
}
```

#### Response (Thất bại do tài khoản bị khóa - HTTP 403 Forbidden)
```json
{
  "success": false,
  "errorCode": "ACCOUNT_BLOCKED",
  "message": "Tài khoản này hiện đang tạm thời bị khóa hoặc vô hiệu hóa truy cập!"
}
```

### 4.2. Lấy danh sách vận hành nhanh (Quick Access Profiles)
*   **Endpoint:** `GET /api/auth/quick-profiles`
*   **Mô tả:** Trả về danh sách tài khoản vận hành của hệ thống để hiển thị ngoài cổng đăng nhập (Chỉ bật khi ở chế độ Demo/Staging).

#### Response (HTTP 200 OK)
```json
[
  {
    "id": "USR-001",
    "username": "admin_super",
    "fullName": "Nguyễn Hoàng Long",
    "role": "SUPERADMIN",
    "status": "ACTIVE"
  },
  {
    "id": "USR-002",
    "username": "operator_hanoi",
    "fullName": "Trần Thanh Sơn",
    "role": "OPERATOR",
    "status": "ACTIVE"
  }
]
```

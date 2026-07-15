# URD - Quản trị Người Dùng Hệ Thống (System Users)

## 1. Tổng quan & Đối tượng sử dụng
*   **Mã màn hình:** `system-users`
*   **Mô tả:** Nơi duy nhất để quản lý các tài khoản nhân viên vận hành, kỹ thuật viên và quản trị viên hệ thống. Cho phép cấu hình phân quyền vai trò (Roles) chi tiết và tạm ngưng hoặc khóa tài khoản vi phạm quy tắc.
*   **Đối tượng sử dụng:** Chỉ duy nhất vai trò `SUPERADMIN` mới có quyền truy cập màn hình bảo mật cao này.

---

## 2. Yêu cầu Nghiệp vụ (Functional Requirements)
*   **Hiển thị danh sách Người dùng:**
    *   Bảng thông tin chi tiết bao gồm: Mã người dùng (UID dạng UUID bảo mật), Tên tài khoản (Username), Họ và Tên, Email liên lạc, Vai trò quản trị (`SUPERADMIN`, `ADMIN`, `OPERATOR`, `TECHNICIAN`), Trạng thái hoạt động (`ACTIVE`, `BLOCKED`, `SUSPENDED`), và Thời gian đăng nhập cuối cùng (Last Login).
*   **Sao chép mã UID nhanh (Fast UID Copy):**
    *   Hệ thống hỗ trợ cơ chế bấm đúp chuột (Double Click) vào chuỗi UID của người dùng để tự động sao chép mã số bảo mật này vào bộ nhớ tạm (Clipboard), kèm thông báo Toast xác nhận thành công.
*   **Cấp quyền / Thay đổi vai trò (Role Management):**
    *   Super Admin có quyền gán một trong các vai trò sau cho bất kỳ người dùng nào:
        *   `SUPERADMIN`: Toàn quyền tối cao, bao gồm cả quản trị tài khoản hệ thống.
        *   `ADMIN`: Quyền quản lý hợp đồng, đối tác, hóa đơn và máy chủ.
        *   `OPERATOR`: Quyền vận hành bật/tắt nguồn máy chủ, cấu hình phân dải mạng và DNS.
        *   `TECHNICIAN`: Quyền chỉ xem chi tiết máy chủ, xem log hệ thống và bật/tắt card mạng phục vụ khắc phục sự cố.
*   **Khóa / Mở khóa tài khoản khẩn cấp (Access Control):**
    *   Super Admin có thể chuyển đổi nhanh trạng thái tài khoản giữa `ACTIVE`, `SUSPENDED` (Tạm ngưng do nghi ngờ sự cố) hoặc `BLOCKED` (Khóa vĩnh viễn do vi phạm an ninh). Tài khoản bị khóa sẽ bị đẩy ra khỏi hệ thống ngay lập tức khi gửi request lên API.
*   **Tạo mới người dùng:**
    *   Cung cấp form thêm tài khoản vận hành mới. Các thông tin bắt buộc: Username, Họ tên, Email, Vai trò, Trạng thái ban đầu, và Mật khẩu khởi tạo.

---

## 3. Yêu cầu Phi chức năng (Non-functional Requirements)
*   **Bảo mật tối cao:**
    *   Tất cả các API thuộc nhóm `/api/system-users` phải được kiểm tra Token và xác thực nghiêm ngặt rằng người dùng hiện tại có vai trò là `SUPERADMIN`.
    *   Các mật khẩu khi khởi tạo phải đáp ứng độ phức tạp tối thiểu (ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt).

---

## 4. Đặc tả API hỗ trợ Backend (API Specification)

### 4.1. Lấy danh sách tài khoản quản trị (Get System Users)
*   **Endpoint:** `GET /api/system-users`
*   **Mô tả:** Trả về danh sách tất cả các tài khoản nhân sự nội bộ.

#### Response (HTTP 200 OK)
```json
[
  {
    "id": "USR-001",
    "username": "admin_super",
    "fullName": "Nguyễn Hoàng Long",
    "email": "long.nh@cyber-infra.io",
    "role": "SUPERADMIN",
    "status": "ACTIVE",
    "lastLogin": "Vừa xong"
  },
  {
    "id": "USR-002",
    "username": "operator_hanoi",
    "fullName": "Trần Thanh Sơn",
    "email": "son.tt@cyber-infra.io",
    "role": "OPERATOR",
    "status": "ACTIVE",
    "lastLogin": "14 ngày trước"
  },
  {
    "id": "USR-003",
    "username": "tech_vps_01",
    "fullName": "Lê Văn Tùng",
    "email": "tung.lv@cyber-infra.io",
    "role": "TECHNICIAN",
    "status": "SUSPENDED",
    "lastLogin": "1 tháng trước"
  }
]
```

### 4.2. Thêm mới tài khoản vận hành (Create System User)
*   **Endpoint:** `POST /api/system-users`
*   **Mô tả:** Khởi tạo một tài khoản nhân viên mới.

#### Request Payload
```json
{
  "username": "admin_danang",
  "fullName": "Hoàng Minh Đức",
  "email": "duc.hm@cyber-infra.io",
  "role": "ADMIN",
  "status": "ACTIVE",
  "password": "PasswordSecure999!"
}
```

#### Response (HTTP 201 Created)
```json
{
  "success": true,
  "message": "Tạo tài khoản quản trị mới thành công.",
  "data": {
    "id": "USR-004",
    "username": "admin_danang",
    "fullName": "Hoàng Minh Đức",
    "email": "duc.hm@cyber-infra.io",
    "role": "ADMIN",
    "status": "ACTIVE",
    "lastLogin": "Chưa từng đăng nhập"
  }
}
```

### 4.3. Thay đổi trạng thái hoặc quyền hạn tài khoản (Update User Role & Status)
*   **Endpoint:** `PUT /api/system-users/:id`
*   **Mô tả:** Thay đổi phân quyền hoặc khóa tài khoản của người dùng.

#### Request Payload
```json
{
  "fullName": "Lê Văn Tùng",
  "email": "tung.lv@cyber-infra.io",
  "role": "TECHNICIAN",
  "status": "BLOCKED" // Trạng thái bị khóa vĩnh viễn
}
```

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Cấu hình tài khoản của Lê Văn Tùng đã được thay đổi thành công.",
  "data": {
    "id": "USR-003",
    "username": "tech_vps_01",
    "role": "TECHNICIAN",
    "status": "BLOCKED"
  }
}
```

### 4.4. Xóa tài khoản nhân viên (Delete User)
*   **Endpoint:** `DELETE /api/system-users/:id`
*   **Mô tả:** Xóa bỏ hoàn toàn một tài khoản khỏi hệ thống.

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Tài khoản nhân sự đã được gỡ bỏ hoàn toàn khỏi hệ thống dữ liệu."
}
```

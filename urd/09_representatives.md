# URD - Quản lý Người Đại Diện Pháp Lý (Representatives)

## 1. Tổng quan & Đối tượng sử dụng
*   **Mã màn hình:** `representatives`
*   **Mô tả:** Quản trị danh sách những cá nhân đại diện ký kết hợp đồng thay mặt các tổ chức doanh nghiệp đối tác, liên kết trực tiếp với danh mục Tổ chức.
*   **Đối tượng sử dụng:** Super Admin, Admin.

---

## 2. Yêu cầu Nghiệp vụ (Functional Requirements)
*   **Hiển thị danh sách Người đại diện:**
    *   Bảng hiển thị bao gồm: Họ và Tên, Chức vụ (Ví dụ: Giám đốc, Đại diện Pháp luật, Trưởng phòng IT), Số điện thoại, Email, và Tổ chức trực thuộc của người đại diện đó.
*   **Hành động liên lạc nhanh (Quick contact triggers):**
    *   Người dùng có thể click trực tiếp vào Email hoặc Số điện thoại để gửi thư điện tử hoặc gọi nhanh qua trình quay số di động.
*   **Thêm mới Người đại diện:**
    *   Yêu cầu các thông tin: Họ tên, Chức vụ, Số điện thoại, Email, và lựa chọn Tổ chức liên kết từ danh mục có sẵn.
*   **Cập nhật & Xóa thông tin cá nhân:**
    *   Cho phép chỉnh sửa họ tên, số điện thoại hoặc gán người đại diện sang một tổ chức khác khi có sự thay đổi nhân sự pháp lý.

---

## 3. Yêu cầu Phi chức năng (Non-functional Requirements)
*   **Bảo mật thông tin:**
    *   Bảo vệ dữ liệu thông tin cá nhân nhạy cảm, có cơ chế xác thực quyền truy cập trước khi xuất file danh sách.
*   **Đồng bộ dữ liệu nâng cao:**
    *   Khi xem thông tin một tổ chức, hệ thống có thể truy vấn đồng thời danh sách tất cả các người đại diện pháp lý liên kết trực thuộc.

---

## 4. Đặc tả API hỗ trợ Backend (API Specification)

### 4.1. Lấy danh sách người đại diện (Get Representatives)
*   **Endpoint:** `GET /api/representatives`
*   **Mô tả:** Trả về danh sách tất cả những người đại diện pháp lý cùng thông tin tổ chức liên kết.

#### Response (HTTP 200 OK)
```json
[
  {
    "id": "REP-001",
    "fullName": "Phạm Minh Phú",
    "role": "Tổng Giám Đốc",
    "phone": "0912.345.678",
    "email": "phu.pm@phucuongmedia.vn",
    "orgId": "ORG-001",
    "created_at": "2025-01-10T08:00:00Z"
  },
  {
    "id": "REP-002",
    "fullName": "Trần Thế An",
    "role": "Giám Đốc Công Nghệ (CTO)",
    "phone": "0988.777.666",
    "email": "an.tt@anco-solutions.com",
    "orgId": "ORG-002",
    "created_at": "2025-02-15T09:30:00Z"
  }
]
```

### 4.2. Thêm mới người đại diện (Create Representative)
*   **Endpoint:** `POST /api/representatives`
*   **Mô tả:** Đăng ký thêm mới một nhân sự đại diện pháp lý cho một tổ chức.

#### Request Payload
```json
{
  "fullName": "Nguyễn Việt Anh",
  "role": "Chủ tịch HĐQT",
  "phone": "0904.112.233",
  "email": "anh.nv@techgroup.vn",
  "orgId": "ORG-003"
}
```

#### Response (HTTP 201 Created)
```json
{
  "success": true,
  "message": "Đăng ký thông tin người đại diện pháp lý thành công.",
  "data": {
    "id": "REP-003",
    "fullName": "Nguyễn Việt Anh",
    "role": "Chủ tịch HĐQT",
    "phone": "0904.112.233",
    "email": "anh.nv@techgroup.vn",
    "orgId": "ORG-003"
  }
}
```

### 4.3. Cập nhật thông tin người đại diện (Update Representative)
*   **Endpoint:** `PUT /api/representatives/:id`
*   **Mô tả:** Chỉnh sửa số điện thoại, chức vụ hoặc thông tin liên lạc của người đại diện.

#### Request Payload
```json
{
  "fullName": "Phạm Minh Phú",
  "role": "Tổng Giám Đốc (Đại diện Pháp Luật)",
  "phone": "0912.345.678",
  "email": "phu.pm.updated@phucuongmedia.vn",
  "orgId": "ORG-001"
}
```

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Cập nhật hồ sơ người đại diện thành công.",
  "data": {
    "id": "REP-001",
    "fullName": "Phạm Minh Phú",
    "role": "Tổng Giám Đốc (Đại diện Pháp Luật)",
    "phone": "0912.345.678",
    "email": "phu.pm.updated@phucuongmedia.vn",
    "orgId": "ORG-001"
  }
}
```

### 4.4. Xóa hồ sơ người đại diện (Delete Representative)
*   **Endpoint:** `DELETE /api/representatives/:id`
*   **Mô tả:** Gỡ bỏ thông tin người đại diện pháp luật khỏi hệ thống.

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Đã xóa bỏ thông tin người đại diện thành công."
}
```

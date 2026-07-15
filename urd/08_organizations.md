# URD - Quản lý Tổ chức & Khách hàng (Organizations)

## 1. Tổng quan & Đối tượng sử dụng
*   **Mã màn hình:** `organizations`
*   **Mô tả:** Nơi lưu trữ, quản trị hồ sơ thông tin pháp lý của các cơ quan, tổ chức doanh nghiệp đang cộng tác hoặc thuê hạ tầng công nghệ.
*   **Đối tượng sử dụng:** Super Admin, Admin.

---

## 2. Yêu cầu Nghiệp vụ (Functional Requirements)
*   **Bảng danh sách tổ chức khách hàng:**
    *   Hiển thị thông tin bao gồm: Mã Tổ Chức (ID), Tên tổ chức/Doanh nghiệp, Mã số thuế (MST), Trạng thái (ACTIVE, INACTIVE), Địa chỉ trụ sở, và Email/Số điện thoại đại diện doanh nghiệp.
*   **Tìm kiếm & Tìm kiếm nâng cao:**
    *   Hỗ trợ ô tìm kiếm tức thời theo Tên công ty hoặc Mã số thuế.
*   **Thêm mới tổ chức:**
    *   Cho phép Super Admin / Admin thêm tổ chức khách hàng mới. Các thông tin bắt buộc: Tên Tổ chức, Mã số thuế, Địa chỉ, Trạng thái hoạt động, và thông tin liên hệ chính.
*   **Cập nhật & Ngưng hợp tác:**
    *   Cho phép chỉnh sửa thông tin doanh nghiệp.
    *   Thay đổi trạng thái hoạt động sang `INACTIVE` để tạm thời vô hiệu hóa tất cả các hợp đồng hoặc quyền lợi liên quan đến tổ chức này.

---

## 3. Yêu cầu Phi chức năng (Non-functional Requirements)
*   **Chuẩn hóa dữ liệu:**
    *   Yêu cầu định dạng Mã số thuế (MST) phải là chuỗi số (có thể có gạch ngang đối với chi nhánh, ví dụ: `0102030405` hoặc `0102030405-001`).
    *   Tránh các cột phụ rườm rà không cần thiết để tối ưu hóa không gian hiển thị bảng biểu trên màn hình lớn.

---

## 4. Đặc tả API hỗ trợ Backend (API Specification)

### 4.1. Lấy danh sách tổ chức (Get Organizations)
*   **Endpoint:** `GET /api/organizations`
*   **Mô tả:** Lấy toàn bộ danh sách các pháp nhân khách hàng.

#### Response (HTTP 200 OK)
```json
[
  {
    "id": "ORG-001",
    "name": "Tổng Công ty Truyền thông và Công nghệ Phú Cường",
    "taxCode": "0109283746",
    "address": "Số 45 Lê Thanh Nghị, Quận Hai Bà Trưng, Hà Nội",
    "status": "ACTIVE",
    "email": "contact@phucuongmedia.vn",
    "phone": "024.3999.8888",
    "created_at": "2025-01-10T08:00:00Z"
  },
  {
    "id": "ORG-002",
    "name": "Công ty Cổ phần Giải pháp Số An Cơ",
    "taxCode": "0312984567",
    "address": "Tòa nhà Bitexco, Bến Nghé, Quận 1, TP. Hồ Chí Minh",
    "status": "ACTIVE",
    "email": "info@anco-solutions.com",
    "phone": "028.6255.9999",
    "created_at": "2025-02-15T09:30:00Z"
  }
]
```

### 4.2. Thêm mới tổ chức doanh nghiệp (Create Organization)
*   **Endpoint:** `POST /api/organizations`
*   **Mô tả:** Tạo hồ sơ tổ chức pháp nhân mới.

#### Request Payload
```json
{
  "name": "Tập đoàn Đầu tư và Phát triển Công nghệ Việt Anh",
  "taxCode": "0107776665",
  "address": "Số 12 Khuất Duy Tiến, Thanh Xuân, Hà Nội",
  "status": "ACTIVE",
  "email": "vietanh@techgroup.vn",
  "phone": "024.6655.4433"
}
```

#### Response (HTTP 201 Created)
```json
{
  "success": true,
  "message": "Hồ sơ tổ chức mới đã được thêm thành công vào cơ sở dữ liệu.",
  "data": {
    "id": "ORG-003",
    "name": "Tập đoàn Đầu tư và Phát triển Công nghệ Việt Anh",
    "taxCode": "0107776665",
    "address": "Số 12 Khuất Duy Tiến, Thanh Xuân, Hà Nội",
    "status": "ACTIVE",
    "email": "vietanh@techgroup.vn",
    "phone": "024.6655.4433"
  }
}
```

### 4.3. Cập nhật hồ sơ tổ chức (Update Organization)
*   **Endpoint:** `PUT /api/organizations/:id`
*   **Mô tả:** Thay đổi thông tin địa chỉ, MST hoặc trạng thái đối tác.

#### Request Payload
```json
{
  "name": "Tổng Công ty Truyền thông và Công nghệ Phú Cường (Cập Nhật)",
  "taxCode": "0109283746",
  "address": "Số 45 Lê Thanh Nghị, Quận Hai Bà Trưng, Hà Nội",
  "status": "ACTIVE",
  "email": "contact.new@phucuongmedia.vn",
  "phone": "024.3999.8888"
}
```

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Cập nhật thông tin tổ chức thành công.",
  "data": {
    "id": "ORG-001",
    "name": "Tổng Công ty Truyền thông và Công nghệ Phú Cường (Cập Nhật)",
    "taxCode": "0109283746",
    "address": "Số 45 Lê Thanh Nghị, Quận Hai Bà Trưng, Hà Nội",
    "status": "ACTIVE",
    "email": "contact.new@phucuongmedia.vn",
    "phone": "024.3999.8888"
  }
}
```

### 4.4. Xóa hồ sơ tổ chức (Delete Organization)
*   **Endpoint:** `DELETE /api/organizations/:id`
*   **Mô tả:** Gỡ bỏ hồ sơ tổ chức (Chỉ được phép thực hiện khi tổ chức này không còn bất kỳ hợp đồng hoạt động nào đi kèm).

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Đã xóa hồ sơ tổ chức khách hàng thành công."
}
```

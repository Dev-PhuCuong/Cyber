# URD - Quản trị Tên miền (DNS Zones)

## 1. Tổng quan & Đối tượng sử dụng
*   **Mã màn hình:** `domains`
*   **Mô tả:** Quản lý cấu hình phân giải tên miền (DNS) cho các dải dịch vụ máy chủ thuộc hạ tầng của tổ chức hoặc của khách hàng.
*   **Đối tượng sử dụng:** Super Admin, Admin, Operator.

---

## 2. Yêu cầu Nghiệp vụ (Functional Requirements)
*   **Danh sách dải tên miền (DNS Zones):**
    *   Hiển thị danh sách các Zone tên miền chính (ví dụ: `cyber-infra.io`, `cloud-hanoi.vn`).
    *   Mỗi tên miền chứa các thông tin: Tên miền, Số lượng bản ghi hoạt động (DNS Records count), Trạng thái (ACTIVE, EXPIRED), và Ngày hết hạn tên miền (Expiry Date).
*   **Tìm kiếm & Bộ lọc:**
    *   Tìm kiếm nhanh tên miền theo từ khóa.
    *   Lọc tên miền đã hết hạn hoặc sắp hết hạn để thông báo gia hạn khẩn cấp.
*   **Cấu hình bản ghi DNS (DNS Records):**
    *   Khi click vào tên miền chính, hiển thị ngăn kéo (drawer/panel) danh sách các bản ghi DNS thuộc tên miền đó.
    *   Hỗ trợ các loại bản ghi tiêu chuẩn: `A` (Phân giải IP v4), `AAAA` (Phân giải IP v6), `CNAME` (Tên miền phụ bí danh), `MX` (Máy chủ Email), `TXT` (Bản ghi văn bản xác thực).
    *   Hỗ trợ Thêm, Sửa, Xóa bản ghi DNS với các trường dữ liệu: Tên bản ghi (Subdomain), Loại (Type), Giá trị phân giải (Value/Target IP), và Chỉ số TTL (Time-To-Live).

---

## 3. Yêu cầu Phi chức năng (Non-functional Requirements)
*   **Xác thực định dạng (Validation):**
    *   Backend cần bắt buộc kiểm tra địa chỉ IP hợp lệ khi tạo bản ghi `A` hoặc `AAAA`.
    *   Kiểm tra tính trùng lặp của cặp khóa (Subdomain + Type) trước khi ghi đè bản ghi DNS mới.

---

## 4. Đặc tả API hỗ trợ Backend (API Specification)

### 4.1. Lấy danh sách dải tên miền (Get Domain Zones)
*   **Endpoint:** `GET /api/dns/zones`
*   **Mô tả:** Lấy danh sách tên miền chính đã đăng ký trên hệ thống.

#### Response (HTTP 200 OK)
```json
[
  {
    "id": "ZONE-001",
    "domain": "cyber-infra.io",
    "recordsCount": 15,
    "status": "ACTIVE",
    "expiryDate": "2027-12-01",
    "created_at": "2024-12-01T08:00:00Z"
  },
  {
    "id": "ZONE-002",
    "domain": "cloud-hanoi.vn",
    "recordsCount": 8,
    "status": "ACTIVE",
    "expiryDate": "2026-11-15",
    "created_at": "2025-11-15T09:30:00Z"
  },
  {
    "id": "ZONE-003",
    "domain": "staging-node.com",
    "recordsCount": 2,
    "status": "EXPIRED",
    "expiryDate": "2026-05-01",
    "created_at": "2025-05-01T10:00:00Z"
  }
]
```

### 4.2. Lấy danh sách bản ghi DNS của một Tên miền (Get DNS Records)
*   **Endpoint:** `GET /api/dns/zones/:zoneId/records`
*   **Mô tả:** Lấy tất cả các bản ghi phân giải chi tiết của tên miền được chọn.

#### Response (HTTP 200 OK)
```json
[
  {
    "id": "REC-001",
    "subdomain": "api",
    "type": "A",
    "value": "103.22.142.115",
    "ttl": 3600
  },
  {
    "id": "REC-002",
    "subdomain": "@",
    "type": "MX",
    "value": "10 mail.cyber-infra.io",
    "ttl": 86400
  },
  {
    "id": "REC-003",
    "subdomain": "www",
    "type": "CNAME",
    "value": "cyber-infra.io",
    "ttl": 3600
  }
]
```

### 4.3. Thêm mới bản ghi DNS (Create DNS Record)
*   **Endpoint:** `POST /api/dns/zones/:zoneId/records`
*   **Mô tả:** Khởi tạo thêm bản ghi phân giải DNS mới cho tên miền phụ.

#### Request Payload
```json
{
  "subdomain": "dashboard",
  "type": "A",
  "value": "103.22.142.200",
  "ttl": 3600
}
```

#### Response (HTTP 201 Created)
```json
{
  "success": true,
  "message": "Bản ghi DNS mới đã được cập nhật thành công lên máy chủ NameServer.",
  "data": {
    "id": "REC-004",
    "subdomain": "dashboard",
    "type": "A",
    "value": "103.22.142.200",
    "ttl": 3600
  }
}
```

### 4.4. Xóa bản ghi DNS (Delete DNS Record)
*   **Endpoint:** `DELETE /api/dns/zones/:zoneId/records/:recordId`
*   **Mô tả:** Xóa bản ghi DNS và đồng bộ cập nhật NameServer.

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Đã hủy bỏ bản ghi DNS phân giải thành công."
}
```

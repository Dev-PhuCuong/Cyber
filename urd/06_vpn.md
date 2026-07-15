# URD - Cấu hình Mạng Riêng Ảo (VPN Connections)

## 1. Tổng quan & Đối tượng sử dụng
*   **Mã màn hình:** `vpn`
*   **Mô tả:** Thiết lập bảo mật, giám sát các kênh kết nối đường truyền mã hóa an toàn (IPSec, OpenVPN, WireGuard) nối từ máy khách bên ngoài hoặc các chi nhánh vào vùng mạng lõi.
*   **Đối tượng sử dụng:** Super Admin, Admin, Technician.

---

## 2. Yêu cầu Nghiệp vụ (Functional Requirements)
*   **Hiển thị danh sách kết nối VPN:**
    *   Bảng hiển thị các kênh VPN kèm: Tên kênh, Loại giao thức (WireGuard, IPSec, OpenVPN), Địa chỉ IP đích / Cổng gateway ngoài, dung lượng Rx/Tx (Data Transferred), Trạng thái kết nối (CONNECTED, DISCONNECTED), và Thời gian duy trì kết nối (Uptime).
*   **Bật/Tắt thủ công kết nối VPN:**
    *   Cung cấp nút chuyển đổi (Toggle) cho phép tạm ngắt kết nối hoặc kích hoạt lại đường truyền VPN khẩn cấp.
*   **Thêm mới cấu hình kết nối VPN:**
    *   Form khởi tạo kết nối VPN yêu cầu: Tên kết nối, Loại giao thức, Địa chỉ IP máy đích (Peer IP), Cổng Gateway nội bộ, Khóa bảo mật chia sẻ trước (Pre-shared Key / PSK) hoặc Tải tệp Chứng chỉ mã hóa (Certificate PEM file).
*   **Xóa kết nối VPN:**
    *   Gỡ bỏ cấu hình VPN khi không còn sử dụng.

---

## 3. Yêu cầu Phi chức năng (Non-functional Requirements)
*   **Bảo mật thông tin:**
    *   Không được hiển thị công khai mã khóa Pre-shared Key (PSK) trên giao diện. Thay vào đó, dùng nút "Hiển thị khóa" yêu cầu quyền xác thực, hoặc hiển thị dưới dạng dấu sao `••••••••`.
*   **Đo lường dung lượng:**
    *   Số lượng byte truyền nhận (Rx/Tx) cần được định dạng thân thiện với người dùng (ví dụ: `15.4 GB`, `2.1 MB`).

---

## 4. Đặc tả API hỗ trợ Backend (API Specification)

### 4.1. Lấy danh sách kết nối VPN (Get VPN Connections)
*   **Endpoint:** `GET /api/vpns`
*   **Mô tả:** Lấy toàn bộ danh sách kênh VPN và lưu lượng dữ liệu tức thời.

#### Response (HTTP 200 OK)
```json
[
  {
    "id": "VPN-001",
    "name": "Site-to-Site-Hanoi-Office",
    "type": "IPSec VPN",
    "peerIp": "103.55.12.8",
    "status": "CONNECTED",
    "dataTransferred": "254.5 GB",
    "rx": 139580420000,
    "tx": 114919580000,
    "uptime": "5 ngày 2 giờ",
    "created_at": "2026-03-01T10:00:00Z"
  },
  {
    "id": "VPN-002",
    "name": "WireGuard-Mobile-Technicians",
    "type": "WireGuard",
    "peerIp": "0.0.0.0/0 (Dynamic)",
    "status": "CONNECTED",
    "dataTransferred": "14.2 GB",
    "rx": 8200000000,
    "tx": 6000000000,
    "uptime": "1 ngày 12 giờ",
    "created_at": "2026-04-10T15:30:00Z"
  }
]
```

### 4.2. Thêm mới kênh VPN (Create VPN Connection)
*   **Endpoint:** `POST /api/vpns`
*   **Mô tả:** Thêm mới cấu hình kết nối VPN.

#### Request Payload
```json
{
  "name": "Site-to-Site-TPHCM-Branch",
  "type": "IPSec VPN",
  "peerIp": "103.77.25.14",
  "preSharedKey": "SuperSecretPresharedKey123!",
  "status": "DISCONNECTED"
}
```

#### Response (HTTP 201 Created)
```json
{
  "success": true,
  "message": "Kết nối VPN đã được đăng ký và sẵn sàng khởi chạy.",
  "data": {
    "id": "VPN-003",
    "name": "Site-to-Site-TPHCM-Branch",
    "type": "IPSec VPN",
    "peerIp": "103.77.25.14",
    "status": "DISCONNECTED",
    "dataTransferred": "0 B",
    "uptime": "N/A"
  }
}
```

### 4.3. Bật/Tắt trạng thái kết nối VPN (Toggle VPN Status)
*   **Endpoint:** `PUT /api/vpns/:id/status`
*   **Mô tả:** Đóng hoặc mở lại kênh mã hóa kết nối.

#### Request Payload
```json
{
  "status": "CONNECTED" // Hoặc "DISCONNECTED"
}
```

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "id": "VPN-003",
  "status": "CONNECTED",
  "message": "Đường truyền VPN Site-to-Site-TPHCM-Branch đã được kết nối thành công.",
  "connectedAt": "2026-07-14T18:57:00Z"
}
```

### 4.4. Xóa kết nối VPN (Delete VPN)
*   **Endpoint:** `DELETE /api/vpns/:id`
*   **Mô tả:** Gỡ bỏ cấu hình VPN hoàn toàn.

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Cấu hình VPN đã được xóa bỏ khỏi cơ sở dữ liệu hệ thống."
}
```

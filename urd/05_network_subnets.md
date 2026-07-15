# URD - Quản lý Phân đoạn Mạng ảo (Network Subnets)

## 1. Tổng quan & Đối tượng sử dụng
*   **Mã màn hình:** `network-subnets`
*   **Mô tả:** Thiết lập và quản lý các mạng con (Subnets), dải IP nội bộ CIDR, VLAN ID, cổng Gateway gán cho các phân đoạn hạ tầng khác nhau.
*   **Đối tượng sử dụng:** Super Admin, Admin.

---

## 2. Yêu cầu Nghiệp vụ (Functional Requirements)
*   **Danh sách mạng con:**
    *   Hiển thị thông tin dải CIDR (ví dụ: `192.168.10.0/24`), Gateway IP (ví dụ: `192.168.10.1`), VLAN ID tương ứng, trạng thái hoạt động (ACTIVE, DISABLED), và số lượng máy chủ/IP đang gán trực thuộc mạng này.
*   **Bộ lọc trạng thái:**
    *   Lọc nhanh các Subnets theo trạng thái hoạt động (ACTIVE/DISABLED).
*   **Thêm mới phân đoạn mạng:**
    *   Cung cấp form thêm mới Subnet, yêu cầu nhập: Tên mạng con, dải CIDR, IP Gateway, VLAN ID (phải là số nguyên từ 1 đến 4094), và Trạng thái mặc định ban đầu.
    *   Hệ thống Backend cần kiểm tra bảo đảm dải CIDR mới không bị trùng lặp hoặc giao chồng lấn lên bất kỳ dải mạng con nào hiện có.
*   **Cập nhật cấu hình / Khóa mạng con:**
    *   Cho phép chỉnh sửa các tham số của Subnet hoặc tạm khóa hoạt động (`DISABLED`) của phân đoạn mạng con đó.
    *   Xóa bỏ mạng con: Chỉ cho phép xóa khi không còn bất kỳ máy chủ nào liên kết trực tiếp để tránh hỏng hóc định tuyến hệ thống.

---

## 3. Yêu cầu Phi chức năng (Non-functional Requirements)
*   **Tính chính xác và logic:**
    *   Backend cần thực hiện kiểm tra cấu trúc địa chỉ IP CIDR đúng định dạng IPv4 chuẩn.
    *   Tự động tính toán tổng số IP khả dụng và hiển thị lượng IP đã dùng trực tiếp trên giao diện.

---

## 4. Đặc tả API hỗ trợ Backend (API Specification)

### 4.1. Lấy danh sách Subnets (Get Subnets)
*   **Endpoint:** `GET /api/subnets`
*   **Mô tả:** Trả về tất cả các dải mạng con hiện hữu trong hệ thống.

#### Response (HTTP 200 OK)
```json
[
  {
    "id": "SUB-001",
    "name": "Production Internal VLAN 10",
    "cidr": "192.168.10.0/24",
    "gateway": "192.168.10.1",
    "vlanId": 10,
    "status": "ACTIVE",
    "usedIps": 12,
    "totalIps": 254
  },
  {
    "id": "SUB-002",
    "name": "Storage SAN Cluster Network",
    "cidr": "192.168.20.0/24",
    "gateway": "192.168.20.1",
    "vlanId": 20,
    "status": "ACTIVE",
    "usedIps": 4,
    "totalIps": 254
  },
  {
    "id": "SUB-003",
    "name": "Backup Network Segments",
    "cidr": "192.168.30.0/24",
    "gateway": "192.168.30.1",
    "vlanId": 30,
    "status": "DISABLED",
    "usedIps": 0,
    "totalIps": 254
  }
]
```

### 4.2. Thêm mới phân đoạn mạng (Create Subnet)
*   **Endpoint:** `POST /api/subnets`
*   **Mô tả:** Tạo mới một dải Subnet mạng con.

#### Request Payload
```json
{
  "name": "Development Staging VLAN 40",
  "cidr": "192.168.40.0/24",
  "gateway": "192.168.40.1",
  "vlanId": 40,
  "status": "ACTIVE"
}
```

#### Response (Thành công - HTTP 201 Created)
```json
{
  "success": true,
  "message": "Phân đoạn mạng con mới đã được khởi tạo thành công.",
  "data": {
    "id": "SUB-004",
    "name": "Development Staging VLAN 40",
    "cidr": "192.168.40.0/24",
    "gateway": "192.168.40.1",
    "vlanId": 40,
    "status": "ACTIVE",
    "usedIps": 0,
    "totalIps": 254
  }
}
```

#### Response (Lỗi chồng lấn dải mạng - HTTP 400 Bad Request)
```json
{
  "success": false,
  "errorCode": "CIDR_OVERLAP",
  "message": "Địa chỉ CIDR 192.168.40.0/24 bị chồng lấn (overlap) với dải mạng hiện có!"
}
```

### 4.3. Cập nhật phân đoạn mạng con (Update Subnet)
*   **Endpoint:** `PUT /api/subnets/:id`
*   **Mô tả:** Cập nhật thông số dải CIDR, Tên hoặc trạng thái kích hoạt của Subnet.

#### Request Payload
```json
{
  "name": "Development Staging VLAN 40 Updated",
  "cidr": "192.168.40.0/24",
  "gateway": "192.168.40.1",
  "vlanId": 40,
  "status": "DISABLED"
}
```

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Thông tin mạng con đã được cập nhật thành công.",
  "data": {
    "id": "SUB-004",
    "name": "Development Staging VLAN 40 Updated",
    "cidr": "192.168.40.0/24",
    "gateway": "192.168.40.1",
    "vlanId": 40,
    "status": "DISABLED"
  }
}
```

### 4.4. Xóa mạng con (Delete Subnet)
*   **Endpoint:** `DELETE /api/subnets/:id`
*   **Mô tả:** Xóa hoàn toàn một Subnet khỏi hệ thống.

#### Response (Thành công - HTTP 200 OK)
```json
{
  "success": true,
  "message": "Xóa phân đoạn mạng con thành công."
}
```

#### Response (Thất bại do còn máy chủ liên kết - HTTP 400 Bad Request)
```json
{
  "success": false,
  "errorCode": "SUBNET_IN_USE",
  "message": "Không thể xóa dải mạng con này vì vẫn đang có 12 máy chủ liên kết hoạt động!"
}
```

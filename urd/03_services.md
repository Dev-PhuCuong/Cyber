# URD - Quản lý Hệ Máy chủ (Servers Manager)

## 1. Tổng quan & Đối tượng sử dụng
*   **Mã màn hình:** `services`
*   **Mô tả:** Quản lý vòng đời hoạt động, thông tin cấu hình và thực thi các thao tác điều khiển nguồn khẩn cấp của các máy chủ vật lý và máy chủ ảo VPS trong hạ tầng.
*   **Đối tượng sử dụng:** Super Admin, Admin, Operator, Technician.

---

## 2. Yêu cầu Nghiệp vụ (Functional Requirements)
*   **Hiển thị danh sách máy chủ:**
    *   Hệ thống hiển thị danh sách máy chủ dạng bảng sạch sẽ, trực quan.
    *   Mỗi máy chủ chứa các thông tin: ID, Tên máy chủ, Trạng thái (ONLINE / OFFLINE / MAINTENANCE), Hệ điều hành, IP Công cộng, IP Nội bộ, Cấu hình phần cứng (vCPU, RAM, Storage), và Subnet liên kết.
*   **Tìm kiếm & Bộ lọc nâng cao:**
    *   Tìm kiếm tức thời theo Tên máy chủ, Mã máy chủ, Hệ điều hành hoặc IP.
    *   Bộ lọc máy chủ theo `Trạng thái` (ONLINE, OFFLINE, MAINTENANCE).
    *   Bộ lọc theo `Vị trí/Khu vực` (Node HANOI, Node TPHCM) hoặc theo `Phân đoạn mạng` (VLAN/Subnet).
*   **Thao tác nguồn khẩn cấp trực tiếp (Power Controls):**
    *   `Power On` (Bật máy): Chỉ khả dụng khi máy chủ đang OFFLINE.
    *   `Power Off` (Tắt máy): Chỉ khả dụng khi máy chủ đang ONLINE.
    *   `Reboot` (Khởi động lại): Gửi tín hiệu khởi động lại an toàn cho hệ điều hành.
*   **Thêm mới / Cập nhật cấu hình máy chủ:**
    *   Thêm máy chủ mới vào cụm: Yêu cầu nhập Tên máy chủ, Hệ điều hành, Địa chỉ IP, Cấu hình (vCPU, RAM, Dung lượng đĩa), Subnet con và trạng thái ban đầu.
    *   Sửa đổi thông tin máy chủ hoặc xóa máy chủ khỏi hệ thống hạ tầng quản lý.

---

## 3. Yêu cầu Phi chức năng (Non-functional Requirements)
*   **Đồng bộ trạng thái:**
    *   Hành động thay đổi nguồn (Bật/Tắt/Reboot) cần cập nhật trạng thái hiển thị trên giao diện tức thì và ghi nhận lịch sử thao tác vào hệ thống Log sự kiện.
*   **Trải nghiệm người dùng:**
    *   Các nhãn màu trực quan: ONLINE (Xanh lá), OFFLINE (Đỏ rực), MAINTENANCE (Vàng cam).

---

## 4. Đặc tả API hỗ trợ Backend (API Specification)

### 4.1. Lấy danh sách máy chủ (Get Servers List)
*   **Endpoint:** `GET /api/servers`
*   **Mô tả:** Trả về danh sách đầy đủ tất cả các máy chủ cùng dải lọc tương ứng.
*   **Query Parameters:**
    *   `search`: từ khóa tìm kiếm (Tên, IP, OS)
    *   `status`: lọc theo trạng thái (`ONLINE`, `OFFLINE`, `MAINTENANCE`)
    *   `subnetId`: lọc theo mạng con liên kết.

#### Response (HTTP 200 OK)
```json
[
  {
    "id": "SRV-PRO-X92",
    "name": "K8s-Production-Node-01",
    "status": "ONLINE",
    "os": "Ubuntu Server 22.04 LTS",
    "publicIp": "103.22.142.115",
    "privateIp": "192.168.10.11",
    "cpu": "16 vCPUs",
    "ram": "32 GB RAM",
    "disk": "500 GB NVMe",
    "subnetId": "SUB-001",
    "latency": "4ms",
    "created_at": "2026-01-10T08:00:00Z"
  },
  {
    "id": "SRV-STO-S88",
    "name": "S3-Storage-Cluster-Main",
    "status": "ONLINE",
    "os": "Debian 12 Bookworm",
    "publicIp": "103.22.142.188",
    "privateIp": "192.168.20.5",
    "cpu": "8 vCPUs",
    "ram": "16 GB RAM",
    "disk": "4.0 TB SAS HDD",
    "subnetId": "SUB-002",
    "latency": "12ms",
    "created_at": "2026-02-15T09:30:00Z"
  }
]
```

### 4.2. Thao tác điều khiển nguồn (Server Power Action)
*   **Endpoint:** `POST /api/servers/:id/action`
*   **Mô tả:** Gửi lệnh điều khiển trạng thái nguồn của máy chủ.

#### Request Payload
```json
{
  "action": "reboot" // Các giá trị hợp lệ: "power_on", "power_off", "reboot"
}
```

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Đã gửi lệnh KHỞI ĐỘNG LẠI (Reboot) thành công đến máy chủ K8s-Production-Node-01.",
  "status": "ONLINE", // Trạng thái mới của máy chủ sau khi gửi lệnh
  "timestamp": "2026-07-14T18:56:00Z"
}
```

### 4.3. Thêm mới máy chủ (Create Server)
*   **Endpoint:** `POST /api/servers`
*   **Mô tả:** Đăng ký thêm mới một máy chủ vào trong hệ thống.

#### Request Payload
```json
{
  "name": "VPS-Standard-CentOS-09",
  "status": "ONLINE",
  "os": "CentOS Stream 9",
  "publicIp": "103.22.142.209",
  "privateIp": "192.168.10.88",
  "cpu": "4 vCPUs",
  "ram": "8 GB RAM",
  "disk": "100 GB SSD",
  "subnetId": "SUB-001"
}
```

#### Response (HTTP 201 Created)
```json
{
  "success": true,
  "message": "Máy chủ mới đã được tạo và phân bổ tài nguyên thành công.",
  "data": {
    "id": "SRV-NEW-999",
    "name": "VPS-Standard-CentOS-09",
    "status": "ONLINE",
    "os": "CentOS Stream 9",
    "publicIp": "103.22.142.209",
    "privateIp": "192.168.10.88",
    "cpu": "4 vCPUs",
    "ram": "8 GB RAM",
    "disk": "100 GB SSD",
    "subnetId": "SUB-001"
  }
}
```

### 4.4. Xóa máy chủ khỏi hệ thống (Delete Server)
*   **Endpoint:** `DELETE /api/servers/:id`
*   **Mô tả:** Giải phóng tài nguyên và xóa bỏ máy chủ khỏi hệ quản trị.

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Đã gỡ bỏ máy chủ và giải phóng các địa chỉ IP liên kết thành công."
}
```

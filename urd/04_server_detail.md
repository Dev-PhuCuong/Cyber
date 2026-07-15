# URD - Chi tiết Máy chủ (Server Detail)

## 1. Tổng quan & Đối tượng sử dụng
*   **Mã màn hình:** `server-detail` (Truy cập bằng cách click vào dòng máy chủ ở danh sách Máy chủ)
*   **Mô tả:** Cung cấp thông tin chi tiết chuyên sâu về một máy chủ cụ thể, biểu đồ thời gian thực về tài nguyên phần cứng, quản lý cổng mạng vật lý/ảo hóa, và nhật ký bảng điều khiển (Console System Logs).
*   **Đối tượng sử dụng:** Super Admin, Admin, Operator, Technician.

---

## 2. Yêu cầu Nghiệp vụ (Functional Requirements)
*   **Xem thông số chi tiết (Metadata):**
    *   Hiển thị thông số đầy đủ: Hệ điều hành, Địa chỉ IP Public, IP Private, CPU, RAM, Disk, Mạng con liên kết, Thời gian hoạt động liên tục (Uptime), Ngày khởi tạo.
*   **Biểu đồ hiệu năng riêng biệt:**
    *   Sử dụng biểu đồ dạng sóng thời gian thực hiển thị phần trăm tiêu thụ CPU và dung lượng RAM đã dùng của máy chủ này trong 60 phút gần nhất.
*   **Xem và lọc log điều khiển (Console / Event Logs):**
    *   Hiển thị danh sách log hệ thống và sự kiện vận hành liên quan trực tiếp đến máy chủ này (ví dụ: lệnh reboot, lỗi kết nối mạng, log khởi chạy nhân hạt nhân).
    *   Cho phép lọc nhanh log theo mức độ nghiêm trọng: `ERROR`, `WARNING`, `INFO`.
*   **Quản lý giao diện mạng (Network Interfaces):**
    *   Hiển thị danh sách card mạng (NICs) gắn trên máy chủ kèm địa chỉ MAC, Băng thông cấu hình, IP đã được gán và trạng thái liên kết (Link state: UP/DOWN).
    *   Cho phép thay đổi trạng thái UP/DOWN của card mạng trực tiếp từ xa.

---

## 3. Yêu cầu Phi chức năng (Non-functional Requirements)
*   **Tốc độ:**
    *   Thời gian tải toàn bộ dữ liệu chi tiết, biểu đồ và 50 dòng log gần nhất không vượt quá 800ms.
*   **Khả năng tương tác:**
    *   Log hệ thống cần tự động cuộn xuống dưới cùng (auto-scroll) khi có dòng log mới xuất hiện.

---

## 4. Đặc tả API hỗ trợ Backend (API Specification)

### 4.1. Lấy thông tin chi tiết máy chủ (Get Server Detail)
*   **Endpoint:** `GET /api/servers/:id`
*   **Mô tả:** Trả về toàn bộ siêu dữ liệu và cấu hình chi tiết của máy chủ cụ thể.

#### Response (HTTP 200 OK)
```json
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
  "uptime": "14 ngày 6 giờ 22 phút",
  "created_at": "2026-01-10T08:00:00Z",
  "bandwidth_cap": "1 Gbps",
  "virtualization": "KVM"
}
```

### 4.2. Lấy dữ liệu biểu đồ thời gian thực (Server Resource History)
*   **Endpoint:** `GET /api/servers/:id/metrics`
*   **Mô tả:** Trả về danh sách điểm dữ liệu hiệu năng chi tiết theo từng phút của máy chủ này.

#### Response (HTTP 200 OK)
```json
[
  { "time": "18:00", "cpu": 35, "ram": 42 },
  { "time": "18:10", "cpu": 42, "ram": 45 },
  { "time": "18:20", "cpu": 89, "ram": 55 },
  { "time": "18:30", "cpu": 95, "ram": 62 },
  { "time": "18:40", "cpu": 50, "ram": 58 },
  { "time": "18:50", "cpu": 40, "ram": 56 }
]
```

### 4.3. Lấy log hệ thống máy chủ (Get Server Console Logs)
*   **Endpoint:** `GET /api/servers/:id/logs`
*   **Query Parameters:**
    *   `level`: lọc theo mức độ (`ERROR`, `WARNING`, `INFO`)
    *   `limit`: số lượng log tối đa trả về (mặc định: 50)

#### Response (HTTP 200 OK)
```json
[
  {
    "timestamp": "2026-07-14T18:45:10.021Z",
    "level": "INFO",
    "service": "kernel",
    "message": "Initializing cgroup subsys cpu"
  },
  {
    "timestamp": "2026-07-14T18:45:12.115Z",
    "level": "WARNING",
    "service": "systemd",
    "message": "Configuration file /etc/systemd/system.conf is world-readable"
  },
  {
    "timestamp": "2026-07-14T18:50:00.000Z",
    "level": "ERROR",
    "service": "nginx",
    "message": "Connection refused while connecting to upstream backend API"
  }
]
```

### 4.4. Thay đổi trạng thái cổng mạng (Toggle Network Interface)
*   **Endpoint:** `PUT /api/servers/:id/interfaces/:interfaceId`
*   **Mô tả:** Thay đổi trạng thái kết nối mạng của card mạng (Bật/Tắt card mạng ảo).

#### Request Payload
```json
{
  "status": "UP" // Hoặc "DOWN"
}
```

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "interfaceId": "eth0",
  "status": "UP",
  "message": "Giao diện mạng eth0 đã được kích hoạt thành công."
}
```

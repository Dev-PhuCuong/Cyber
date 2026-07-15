# URD - Bảng điều khiển Tổng quan (Dashboard)

## 1. Tổng quan & Đối tượng sử dụng
*   **Mã màn hình:** `dashboard`
*   **Mô tả:** Cung cấp cái nhìn toàn cảnh về tài nguyên hệ thống vật lý và ảo hóa, trạng thái hoạt động của các máy chủ, phân đoạn mạng, cảnh báo bảo mật gần đây, tổng quan tài chính từ hợp đồng và thông tin trực quan hóa.
*   **Đối tượng sử dụng:** Tất cả vai trò người dùng (Super Admin, Admin, Operator, Technician) - dữ liệu hiển thị có thể được phân quyền tùy thuộc vào vai trò.

---

## 2. Yêu cầu Nghiệp vụ (Functional Requirements)
*   **Hiển thị Widget Tổng quan (Cards):**
    *   `Tổng số máy chủ`: Tổng số bản ghi máy chủ trong hệ thống.
    *   `Máy chủ đang hoạt động (ONLINE)`: Số máy chủ có trạng thái hoạt động trực tuyến.
    *   `Dải mạng hoạt động (Subnets)`: Số lượng phân đoạn mạng con đang hoạt động.
    *   `DNS Zone`: Số lượng dải tên miền được quản trị.
*   **Biểu diễn hiệu năng tài nguyên (Hệ thống thời gian thực):**
    *   `CPU Usage`: Tỷ lệ tải CPU trung bình toàn hệ thống (Dưới dạng biểu đồ đường hoặc sóng % tải).
    *   `RAM Usage`: Tổng dung lượng RAM đã sử dụng / Tổng tài nguyên phân bổ (GB).
    *   `Network Traffic`: Lưu lượng băng thông vào/ra của hệ thống (Mbps).
    *   `Storage Allocation`: Tổng dung lượng ổ cứng đã sử dụng / Còn trống (TB).
*   **Quản lý Cảnh báo (Recent Security Alerts & Incident Logs):**
    *   Hiển thị danh sách các log lỗi hoặc sự cố của hệ thống theo dạng bảng, sắp xếp theo thứ tự mới nhất giảm dần.
    *   Mỗi cảnh báo có mức độ nghiêm trọng: `CRITICAL` (Màu đỏ), `WARNING` (Màu vàng), `INFO` (Màu xanh/xám).
    *   Hỗ trợ tương tác trực tiếp: Cho phép đánh dấu là Đã xử lý (`RESOLVED`) để tắt cảnh báo.
*   **Báo cáo tài chính nhanh (Financial Metric Overview):**
    *   Hiển thị tổng doanh thu từ tất cả các hợp đồng hoạt động (`ACTIVE`).
    *   Tính tổng giá trị các hợp đồng dịch vụ thuê hạ tầng bằng VNĐ.

---

## 3. Yêu cầu Phi chức năng (Non-functional Requirements)
*   **Thời gian thực (Real-time updates):**
    *   Chỉ số hiệu năng (CPU, RAM, Băng thông) cần được cập nhật tự động sau mỗi 5-10 giây để đảm bảo thông tin khớp thực tế.
*   **Trực quan hóa (Data Visualization):**
    *   Sử dụng các biểu đồ SVG (Recharts, D3) mượt mà, hỗ trợ responsive hoàn hảo trên cả di động và màn hình ultra-wide.

---

## 4. Đặc tả API hỗ trợ Backend (API Specification)

### 4.1. Lấy số liệu thống kê nhanh (Metric Totals)
*   **Endpoint:** `GET /api/dashboard/stats`
*   **Mô tả:** Trả về các con số tổng quan cho các widget ở trên cùng trang Dashboard.

#### Response (HTTP 200 OK)
```json
{
  "totalServers": 15,
  "onlineServers": 12,
  "activeSubnets": 8,
  "dnsZones": 4,
  "totalRevenueVnd": 121200000,
  "activeContractsCount": 3
}
```

### 4.2. Lấy số liệu hiệu năng hệ thống (Resource Performance Metrics)
*   **Endpoint:** `GET /api/dashboard/resource-utilization`
*   **Mô tả:** Trả về dữ liệu lịch sử tải hệ thống trong 24h gần nhất để vẽ biểu đồ hiệu năng.

#### Response (HTTP 200 OK)
```json
{
  "cpuHistory": [
    { "timestamp": "08:00", "usage": 42 },
    { "timestamp": "09:00", "usage": 55 },
    { "timestamp": "10:00", "usage": 78 },
    { "timestamp": "11:00", "usage": 65 },
    { "timestamp": "12:00", "usage": 38 },
    { "timestamp": "13:00", "usage": 49 },
    { "timestamp": "14:00", "usage": 82 }
  ],
  "ramHistory": [
    { "timestamp": "08:00", "used": 128, "total": 256 },
    { "timestamp": "10:00", "used": 142, "total": 256 },
    { "timestamp": "12:00", "used": 115, "total": 256 },
    { "timestamp": "14:00", "used": 195, "total": 256 }
  ],
  "networkTraffic": [
    { "timestamp": "08:00", "inflow": 450, "outflow": 520 },
    { "timestamp": "10:00", "inflow": 600, "outflow": 710 },
    { "timestamp": "12:00", "inflow": 380, "outflow": 450 },
    { "timestamp": "14:00", "inflow": 890, "outflow": 980 }
  ]
}
```

### 4.3. Danh sách cảnh báo gần đây (Recent Security Alerts)
*   **Endpoint:** `GET /api/dashboard/alerts?limit=5`
*   **Mô tả:** Trả về danh sách cảnh báo bảo mật hoặc lỗi hệ thống chưa được xử lý.

#### Response (HTTP 200 OK)
```json
[
  {
    "id": "ALT-001",
    "timestamp": "2026-07-14 18:30:00",
    "serverName": "SRV-PRO-X92",
    "message": "Nhiệt độ CPU vượt ngưỡng an toàn (82°C)",
    "severity": "CRITICAL",
    "status": "UNRESOLVED"
  },
  {
    "id": "ALT-002",
    "timestamp": "2026-07-14 17:15:00",
    "serverName": "SRV-STO-S88",
    "message": "Phát hiện đột biến lưu lượng (Spike) kết nối từ IP 185.22.14.99",
    "severity": "WARNING",
    "status": "UNRESOLVED"
  }
]
```

### 4.4. Đánh dấu giải quyết cảnh báo (Resolve Alert)
*   **Endpoint:** `PUT /api/dashboard/alerts/:id/resolve`
*   **Mô tả:** Đánh dấu một cảnh báo là đã được giải quyết hoặc tắt khỏi danh sách hiển thị khẩn cấp.

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Cảnh báo đã được đánh dấu giải quyết thành công.",
  "resolvedAt": "2026-07-14T18:55:00Z"
}
```

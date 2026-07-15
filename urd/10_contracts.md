# URD - Quản lý Hợp đồng Thuê Hạ tầng (Contracts)

## 1. Tổng quan & Đối tượng sử dụng
*   **Mã màn hình:** `contracts`
*   **Mô tả:** Nơi khởi tạo, quản lý toàn bộ vòng đời hồ sơ hợp đồng dịch vụ thuê máy chủ/hạ tầng, kiểm soát thời hạn, tổng giá trị hợp đồng (dựa trên gói dịch vụ chọn lựa), trạng thái thanh toán và liên kết máy chủ ảo.
*   **Đối tượng sử dụng:** Super Admin, Admin.

---

## 2. Quy tắc Nghiệp vụ Trọng yếu (Core Business Rules)
*   **Giá trị hợp đồng động phụ thuộc vào Gói dịch vụ (Dynamic Value by Service Package):**
    *   Tổng giá trị của hợp đồng phụ thuộc trực tiếp vào việc lựa chọn gói dịch vụ của hệ thống hoặc nhập gói tùy chỉnh.
    *   *Ví dụ cụ thể:* Hợp đồng A chọn gói dịch vụ `"Thuê máy chủ ảo VPS Standard 1 năm"` với giá niêm yết là `10.000.000 VNĐ`, hệ thống sẽ tự động gán tổng giá trị hợp đồng này là `10.000.000 VNĐ`.
*   **Danh sách Gói dịch vụ Mặc định của Hệ thống:**
    1.  `vps-standard-1y`: Thuê Máy chủ ảo VPS Standard 1 năm - **10,000,000 VNĐ** (12 tháng, trọn gói 1 năm)
    2.  `vps-standard-6m`: Thuê Máy chủ ảo VPS Standard 6 tháng - **5,000,000 VNĐ** (6 tháng, trọn gói 6 tháng)
    3.  `vps-standard-1m`: Thuê Máy chủ ảo VPS Standard 1 tháng - **900,000 VNĐ** (1 tháng, hàng tháng)
    4.  `vps-high-1y`: Thuê cụm Máy chủ High-Performance 1 năm - **54,000,000 VNĐ** (12 tháng, trọn gói 1 năm)
    5.  `vps-high-6m`: Thuê cụm Máy chủ High-Performance 6 tháng - **28,000,000 VNĐ** (6 tháng, trọn gói 6 tháng)
    6.  `vps-high-1m`: Thuê cụm Máy chủ High-Performance 1 tháng - **5,000,000 VNĐ** (1 tháng, hàng tháng)
    7.  `vps-storage-1y`: Thuê VPS Lưu Trữ chuyên dụng 1 năm - **20,000,000 VNĐ** (12 tháng, trọn gói 1 năm)
    8.  `vps-storage-6m`: Thuê VPS Lưu Trữ chuyên dụng 6 tháng - **10,800,000 VNĐ** (6 tháng, trọn gói 6 tháng)
    9.  `vps-storage-1m`: Thuê VPS Lưu Trữ chuyên dụng 1 tháng - **2,000,000 VNĐ** (1 tháng, hàng tháng)
    10. `custom`: Tùy cấu hình (Nhập thủ công tên dịch vụ, chu kỳ thanh toán và tự điền giá trị tùy chỉnh).
*   **Tự động tính ngày hết hạn (Auto Expiry Calculation):**
    *   Khi người dùng chọn một dải Ngày bắt đầu hợp đồng (`startDate`) và chọn một Gói dịch vụ hệ thống có dải thời gian định sẵn (ví dụ: 12 tháng), hệ thống frontend và API backend cần tự động tính toán Ngày hết hạn hợp đồng (`endDate`) dự kiến tương ứng.

---

## 3. Yêu cầu Nghiệp vụ Giao diện (Functional Requirements)
*   **Hiển thị danh sách Hợp đồng:**
    *   Bảng hiển thị đầy đủ: Số hợp đồng, Tổ chức/Doanh nghiệp ký kết, Gói dịch vụ đã chọn, Thời hạn hợp đồng, Tổng giá trị (VNĐ), Chu kỳ thanh toán, và Trạng thái hợp đồng (`ACTIVE`, `EXPIRED`, `PENDING`, `TERMINATED`).
*   **Thống kê tổng tài chính hợp đồng:**
    *   Tính tổng toàn bộ giá trị của tất cả hợp đồng trong danh sách để làm căn cứ báo cáo doanh thu hạ tầng.
*   **Cấp mới / Gia hạn Hợp đồng:**
    *   Khi cấp mới, người dùng chọn Bên thuê (Organization), Người đại diện (Representative), dải máy chủ gán kèm, Ngày bắt đầu, Gói dịch vụ liên kết.
    *   Nếu chọn gói dịch vụ hệ thống có sẵn, trường "Tổng giá trị" sẽ bị khóa (`disabled`) và tự động áp giá niêm yết của gói. Nếu chọn "Tùy cấu hình (Nhập thủ công)", người dùng có thể tự gõ Tên dịch vụ, Chu kỳ và Giá trị VNĐ mong muốn.
*   **Cập nhật trạng thái gia hạn:**
    *   Hỗ trợ thiết lập trạng thái tự động gia hạn hợp đồng: `RENEW` (Gia hạn tự động), `RE_RENEW` (Cần xác nhận lại), hoặc `STOP_RENEW` (Ngưng gia hạn khi hết hạn).

---

## 4. Đặc tả API hỗ trợ Backend (API Specification)

### 4.1. Lấy danh sách hợp đồng (Get Contracts List)
*   **Endpoint:** `GET /api/contracts`
*   **Mô tả:** Trả về danh sách tất cả các hợp đồng thuê hạ tầng dịch vụ.

#### Response (HTTP 200 OK)
```json
[
  {
    "id": "CON-001",
    "contractCode": "PC-CYBER-2026-001",
    "contractNumber": "PC-CYBER-2026-001",
    "orgId": "ORG-001",
    "repId": "REP-001",
    "serverIds": ["SRV-PRO-X92", "SRV-CLD-W11"],
    "startDate": "2026-01-01",
    "endDate": "2027-01-01",
    "value": 54000000,
    "status": "ACTIVE",
    "signedDate": "2025-12-25",
    "renewalStatus": "RE_RENEW",
    "servicePackage": "Thuê cụm Máy chủ High-Performance 1 năm",
    "billingCycle": "Trọn gói 1 năm"
  },
  {
    "id": "CON-003",
    "contractCode": "VA-CYBER-2025-099",
    "contractNumber": "VA-CYBER-2025-099",
    "orgId": "ORG-003",
    "repId": "REP-003",
    "serverIds": ["SRV-CLD-W11"],
    "startDate": "2025-12-01",
    "endDate": "2026-12-01",
    "value": 10000000,
    "status": "ACTIVE",
    "signedDate": "2025-11-28",
    "renewalStatus": "RE_RENEW",
    "servicePackage": "Thuê Máy chủ ảo VPS Standard 1 năm",
    "billingCycle": "Trọn gói 1 năm"
  }
]
```

### 4.2. Thêm mới hợp đồng (Create Contract)
*   **Endpoint:** `POST /api/contracts`
*   **Mô tả:** Khởi tạo một hợp đồng thuê dịch vụ mới. Giá trị được kiểm tra trùng khớp với biểu phí dịch vụ của gói đã chọn.

#### Request Payload
```json
{
  "contractCode": "PC-CYBER-2026-099",
  "orgId": "ORG-001",
  "repId": "REP-001",
  "serverIds": ["SRV-PRO-X92"],
  "startDate": "2026-07-14",
  "endDate": "2027-07-14",
  "value": 10000000,
  "status": "ACTIVE",
  "signedDate": "2026-07-14",
  "renewalStatus": "RENEW",
  "servicePackage": "Thuê Máy chủ ảo VPS Standard 1 năm",
  "billingCycle": "Trọn gói 1 năm"
}
```

#### Response (HTTP 201 Created)
```json
{
  "success": true,
  "message": "Hợp đồng thuê hạ tầng mới đã được cấp và kích hoạt thành công.",
  "data": {
    "id": "CON-005",
    "contractCode": "PC-CYBER-2026-099",
    "orgId": "ORG-001",
    "repId": "REP-001",
    "serverIds": ["SRV-PRO-X92"],
    "startDate": "2026-07-14",
    "endDate": "2027-07-14",
    "value": 10000000,
    "status": "ACTIVE",
    "signedDate": "2026-07-14",
    "renewalStatus": "RENEW",
    "servicePackage": "Thuê Máy chủ ảo VPS Standard 1 năm",
    "billingCycle": "Trọn gói 1 năm"
  }
}
```

### 4.3. Cập nhật thông tin / Gia hạn hợp đồng (Update / Renew Contract)
*   **Endpoint:** `PUT /api/contracts/:id`
*   **Mô tả:** Cập nhật thông tin chi tiết hoặc trạng thái thanh toán, gia hạn hợp đồng.

#### Request Payload
```json
{
  "contractCode": "PC-CYBER-2026-001",
  "orgId": "ORG-001",
  "repId": "REP-001",
  "serverIds": ["SRV-PRO-X92", "SRV-CLD-W11"],
  "startDate": "2026-01-01",
  "endDate": "2027-01-01",
  "value": 54000000,
  "status": "ACTIVE",
  "signedDate": "2025-12-25",
  "renewalStatus": "RENEW",
  "servicePackage": "Thuê cụm Máy chủ High-Performance 1 năm",
  "billingCycle": "Trọn gói 1 năm"
}
```

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Cập nhật dữ liệu hợp đồng thành công.",
  "data": {
    "id": "CON-001",
    "contractCode": "PC-CYBER-2026-001",
    "value": 54000000,
    "status": "ACTIVE",
    "renewalStatus": "RENEW"
  }
}
```

### 4.4. Xóa hợp đồng (Delete Contract)
*   **Endpoint:** `DELETE /api/contracts/:id`
*   **Mô tả:** Xóa bỏ hợp đồng hoàn toàn khỏi hệ thống dữ liệu.

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Đã xóa hồ sơ hợp đồng thành công."
}
```

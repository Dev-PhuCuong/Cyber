# URD - Hóa đơn & Thanh toán (Billing)

## 1. Tổng quan & Đối tượng sử dụng
*   **Mã màn hình:** `billing`
*   **Mô tả:** Hệ thống quản lý tài chính và các hóa đơn định kỳ phát sinh trực tiếp từ các hợp đồng thuê hạ tầng máy chủ của các tổ chức khách hàng.
*   **Đối tượng sử dụng:** Super Admin, Admin.

---

## 2. Yêu cầu Nghiệp vụ (Functional Requirements)
*   **Hiển thị danh sách Hóa đơn:**
    *   Bảng dữ liệu hiển thị: Mã hóa đơn, Tên Tổ chức khách hàng, Số hợp đồng liên kết, Tổng tiền cần thanh toán (VNĐ), Hạn thanh toán (Due Date), Trạng thái thanh toán (`PAID` - Đã thanh toán, `UNPAID` - Chưa thanh toán, `OVERDUE` - Quá hạn), và Ngày giao dịch gần nhất.
*   **Lọc và Tìm kiếm hóa đơn:**
    *   Tìm kiếm hóa đơn nhanh chóng theo Tên khách hàng hoặc Mã hóa đơn.
    *   Lọc hóa đơn theo Trạng thái thanh toán để thống kê nợ đọng hoặc doanh thu khả dụng.
*   **Xuất hóa đơn tự động (Invoice Generator):**
    *   Hệ thống Backend tự động tạo hóa đơn nháp định kỳ (hàng tháng hoặc theo kỳ) dựa trên biểu phí dịch vụ ghi nhận trong hợp đồng và gửi thông báo thanh toán tự động qua hệ thống.
*   **Ghi nhận thanh toán thủ công (Mark as Paid):**
    *   Khi khách hàng thanh toán qua chuyển khoản ngân hàng hoặc tiền mặt, Admin có thể click xác nhận thanh toán thành công để chuyển trạng thái từ `UNPAID` / `OVERDUE` sang `PAID`.

---

## 3. Yêu cầu Phi chức năng (Non-functional Requirements)
*   **Tính toán tài chính:**
    *   Mọi thông số tiền tệ phải hiển thị ở đơn vị VNĐ, sử dụng định dạng phân cách hàng nghìn rõ ràng (ví dụ: `54.000.000 VNĐ`).
    *   Backend cần kiểm soát không cho phép sửa đổi số tiền trên hóa đơn đã được thanh toán thành công (`PAID`).

---

## 4. Đặc tả API hỗ trợ Backend (API Specification)

### 4.1. Lấy danh sách hóa đơn (Get Invoices)
*   **Endpoint:** `GET /api/billing/invoices`
*   **Mô tả:** Trả về danh sách tất cả các hóa đơn tài chính của hệ thống.

#### Response (HTTP 200 OK)
```json
[
  {
    "id": "INV-2026-001",
    "orgId": "ORG-001",
    "contractId": "CON-001",
    "amount": 54000000,
    "dueDate": "2026-07-30",
    "status": "UNPAID",
    "issuedDate": "2026-07-01",
    "paymentDate": null
  },
  {
    "id": "INV-2026-002",
    "orgId": "ORG-002",
    "contractId": "CON-002",
    "amount": 10800000,
    "dueDate": "2026-06-15",
    "status": "PAID",
    "issuedDate": "2026-06-01",
    "paymentDate": "2026-06-12"
  }
]
```

### 4.2. Ghi nhận thanh toán hóa đơn (Mark Invoice as Paid)
*   **Endpoint:** `PUT /api/billing/invoices/:id/pay`
*   **Mô tả:** Chuyển trạng thái hóa đơn sang đã thanh toán, lưu vết ngày giờ thực thi giao dịch.

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Hóa đơn INV-2026-001 đã được xác nhận thanh toán trọn gói thành công.",
  "status": "PAID",
  "paymentDate": "2026-07-14T18:58:00Z"
}
```

### 4.3. Tạo mới hóa đơn thủ công (Create Invoice Manually)
*   **Endpoint:** `POST /api/billing/invoices`
*   **Mô tả:** Ghi nhận một giao dịch phát sinh bất thường ngoài hợp đồng (ví dụ: Phí nâng cấp ổ cứng tức thời).

#### Request Payload
```json
{
  "orgId": "ORG-001",
  "contractId": "CON-001",
  "amount": 2500000,
  "dueDate": "2026-08-10",
  "status": "UNPAID",
  "description": "Phí nâng cấp ổ cứng NVMe bổ sung cho máy chủ Production"
}
```

#### Response (HTTP 201 Created)
```json
{
  "success": true,
  "message": "Hóa đơn phát sinh mới đã được khởi tạo thành công.",
  "data": {
    "id": "INV-2026-999",
    "orgId": "ORG-001",
    "amount": 2500000,
    "status": "UNPAID",
    "dueDate": "2026-08-10"
  }
}
```

### 4.4. Xóa hóa đơn nháp (Delete Draft Invoice)
*   **Endpoint:** `DELETE /api/billing/invoices/:id`
*   **Mô tả:** Hủy hóa đơn sai lệch (Chỉ khả dụng khi trạng thái hóa đơn là `UNPAID`).

#### Response (HTTP 200 OK)
```json
{
  "success": true,
  "message": "Đã xóa bỏ hóa đơn thành công."
}
```

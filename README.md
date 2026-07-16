# Cyber-Infra

Dashboard quản lý hạ tầng: server, mạng, VPN, domain, tổ chức, hợp đồng và billing.

Stack: **React 19**, **TypeScript**, **Vite**, **Tailwind CSS 4**.

---

## Yêu cầu

- Node.js 20+ (khuyến nghị LTS)
- npm (đi kèm Node)

---

## Setup & chạy

### 1. Clone và cài dependency

```bash
git clone <repo-url>
cd Cyber
npm install
```

### 2. Cấu hình môi trường

```bash
cp .env.example .env
```

Chỉnh `.env` nếu cần:

| Biến | Mô tả |
|------|--------|
| `GEMINI_API_KEY` | API key Gemini (nếu dùng AI) |
| `APP_URL` | URL app (callback / self-link) |

### 3. Chạy local

```bash
npm run dev
```

App chạy tại: [http://localhost:3000](http://localhost:3000)

### 4. Script khác

| Lệnh | Mục đích |
|------|----------|
| `npm run build` | Build production → `dist/` |
| `npm run preview` | Xem bản build |
| `npm run lint` | Kiểm tra TypeScript (`tsc --noEmit`) |
| `npm run clean` | Xóa `dist` và file build tạm |

---

## Git: đặt tên nhánh

Format:

```text
<type>/<short-description>
```

| Type | Khi dùng |
|------|----------|
| `feat/` | Tính năng mới |
| `fix/` | Sửa bug |
| `chore/` | Việc phụ (config, deps, docs) |
| `refactor/` | Refactor, không đổi hành vi |
| `docs/` | Chỉ tài liệu |
| `hotfix/` | Sửa gấp trên production |

**Quy tắc mô tả:** kebab-case, ngắn, tiếng Anh.

```text
feat/login-auth
fix/sidebar-active-state
chore/update-urd-docs
refactor/state-context
```

Nhánh chính: `main`. Tạo PR từ nhánh feature → `main`.

### Ví dụ tạo nhánh mới

Luôn bắt đầu từ `main` mới nhất:

```bash
git checkout main
git pull origin main
```

**1. Thêm màn VPN filters**

```bash
git checkout -b feat/vpn-connection-filters
```

**2. Sửa lỗi badge status trên Dashboard**

```bash
git checkout -b fix/dashboard-status-badge
```

**3. Cập nhật tài liệu URD / README**

```bash
git checkout -b docs/readme-setup-guide
# hoặc
git checkout -b chore/update-urd-servers
```

**4. Refactor state toàn app**

```bash
git checkout -b refactor/app-state-context
```

**5. Hotfix billing sau khi đã lên production**

```bash
git checkout -b hotfix/billing-invoice-total
```

Sau khi xong việc trên nhánh:

```bash
git push -u origin HEAD
# Mở PR vào main (GitHub UI hoặc: gh pr create)
```

---

## Git: viết commit

Dùng [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<scope>): <mô tả ngắn>
```

| Type | Ý nghĩa |
|------|---------|
| `feat` | Thêm tính năng |
| `fix` | Sửa lỗi |
| `chore` | Việc bảo trì / docs / tooling |
| `refactor` | Đổi code, không thêm feature / không fix bug |
| `style` | Format, CSS, không đổi logic |
| `perf` | Tối ưu hiệu năng |
| `test` | Thêm / sửa test |

**Scope** (tuỳ chọn): module liên quan — `auth`, `dashboard`, `servers`, `urd`, `billing`, …

**Mô tả:**

- Imperative, tiếng Anh, ngắn (≤ ~72 ký tự phần subject)
- Không viết hoa chữ đầu không cần thiết, không dấu chấm cuối
- Tập trung **why**, không liệt kê từng file

Một commit = một ý. Tránh commit lẫn feat + refactor lớn không liên quan.

### Ví dụ viết commit

Quy trình cơ bản:

```bash
git status
git add path/to/file.tsx          # hoặc: git add .
git commit -m "feat(vpn): add connection status filter"
```

**Theo type:**

```text
feat(auth): implement user authentication flow
feat(vpn): add connection status filter
feat(billing): show invoice download action

fix(dashboard): correct server status badge colors
fix(sidebar): highlight active menu item

chore(urd): remove services management documentation
docs(readme): add setup and git workflow guide

refactor(store): simplify theme toggle in StateContext
style(login): align form spacing on small screens
perf(services): reduce re-renders in server list
```

**Một nhánh, nhiều commit (ví dụ `feat/vpn-connection-filters`):**

```bash
git add src/features/vpn/VpnView.tsx
git commit -m "feat(vpn): add status filter dropdown"

git add src/services/infraService.ts
git commit -m "feat(vpn): filter connections by status in service"

git add urd/06_vpn.md
git commit -m "docs(urd): document vpn filter behavior"
```

**Commit có body (khi cần giải thích thêm):**

```bash
git commit -m "$(cat <<'EOF'
fix(billing): correct invoice total rounding

Use cents-based math so VAT lines no longer drift by 1 VND.
EOF
)"
```

**Tránh:**

```text
❌ update code
❌ fix bug
❌ WIP
❌ feat(vpn): Add Filter. Update VpnView.tsx and infraService.ts.
```

**Nên:**

```text
✅ feat(vpn): add connection status filter
✅ fix(billing): correct invoice total rounding
```

---

## Cấu trúc `src`

```text
src/
├── main.tsx                 # Entry: mount React
├── App.tsx                  # Shell + routing theo currentView
├── index.css                # Global styles / Tailwind
├── types.ts                 # Type dùng chung
│
├── components/              # UI dùng lại nhiều màn
│   ├── Sidebar.tsx
│   ├── TopHeader.tsx
│   ├── Pagination.tsx
│   └── CyberBackgroundEffects.tsx
│
├── features/                # Theo màn hình / domain nghiệp vụ
│   ├── auth/                # Login
│   ├── dashboard/
│   ├── services/            # Danh sách server / dịch vụ
│   ├── server-detail/
│   ├── network/
│   ├── network-subnets/
│   ├── vpn/
│   ├── domains/
│   ├── organizations/
│   ├── representatives/
│   ├── contracts/
│   ├── system-users/
│   ├── billing/
│   ├── profile/
│   └── settings/
│
├── store/
│   └── StateContext.tsx     # State toàn app (user, theme, view, …)
│
└── services/
    └── infraService.ts      # Gọi API / data layer
```

### Quy ước khi thêm code

| Thư mục | Đặt gì vào đây |
|---------|----------------|
| `features/<name>/` | Màn hình / flow nghiệp vụ (`*View.tsx`) |
| `components/` | Component dùng chung (≥ 2 features) |
| `services/` | Logic gọi API, không UI |
| `store/` | State / context toàn cục |
| `types.ts` | Type/interface dùng chung |

Specs UI/UX nằm trong thư mục `urd/` (không nằm trong `src`).

Alias import: `@/` → root project (xem `vite.config.ts`).

---

## Tài liệu liên quan

- `urd/` — mô tả màn hình và luồng nghiệp vụ
- `metadata.json` — metadata app (Cyber-Infra)
- `.env.example` — mẫu biến môi trường

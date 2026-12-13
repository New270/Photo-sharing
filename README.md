# Photo Sharing App

Ứng dụng chia sẻ ảnh gồm Backend (Express + Mongoose + MongoDB Atlas) và Frontend (React + Material UI).

## Cấu trúc thư mục

- `photo-sharing-server/` — Express API server (cổng `8081`)
- `photo-sharing-v1/photo-sharing-v1/` — React frontend (cổng `3000`, proxy API sang `:8081`)
- `.devcontainer/` — Cấu hình chạy trực tiếp trên GitHub Codespaces

## Chạy trên GitHub Codespaces

1. Trong GitHub Repo **Settings → Secrets and variables → Codespaces**, thêm 2 secret:
   - `DB_URL`: Chuỗi kết nối MongoDB Atlas
   - `SESSION_SECRET`: Chuỗi bí mật cho `express-session`
2. Trên **MongoDB Atlas → Network Access**, đảm bảo cho phép kết nối từ Codespaces (`0.0.0.0/0`).
3. Mở repo bằng **Code → Codespaces → Create codespace on main**. Codespaces sẽ tự cài `node_modules` cho cả Backend và Frontend.
4. Khởi chạy cả Backend lẫn Frontend bằng 1 lệnh tại thư mục gốc:
   ```bash
   npm start
   ```
5. Mở cổng `3000` (Frontend) từ tab **Ports** của Codespaces.

## Chạy ở máy local

1. Tạo file `photo-sharing-server/.env` dựa theo `photo-sharing-server/.env.example`.
2. Cài dependencies (chỉ cần chạy 1 lần):
   ```bash
   npm run install:all
   ```
3. Khởi chạy cả Backend và Frontend:
   ```bash
   npm start
   ```
   Hoặc chạy riêng từng phần trong 2 terminal:
   ```bash
   cd photo-sharing-server && npm start
   cd photo-sharing-v1/photo-sharing-v1 && npm start
   ```

## Tài khoản demo (dữ liệu seed)

- `ian0` / `123456`
- Có thể đăng ký tài khoản mới trực tiếp trên màn hình Login/Register.

# ✿ Photobooth App

Web photobooth chạy trên trình duyệt điện thoại.

## Cấu trúc project

```
src/
├── App.js                  ← Root: điều hướng 3 màn hình
├── App.css
├── index.js                ← Entry point
├── index.css               ← Global styles
├── config.js               ← Cấu hình FRAMES và PATTERNS
├── canvasHelpers.js        ← Hàm vẽ nền và frame lên canvas
└── components/
    ├── SetupScreen.js      ← Màn 1: chọn số ảnh, frame, nền
    ├── SetupScreen.css
    ├── CameraScreen.js     ← Màn 2: camera + countdown + chụp
    ├── CameraScreen.css
    ├── ResultScreen.js     ← Màn 3: ghép ảnh + download
    └── ResultScreen.css
```

## Cài đặt và chạy

```bash
npm install
npm start
```

> ⚠️ Camera chỉ hoạt động trên **https://** hoặc **localhost**.

## Deploy

```bash
npm run build
```
Sau đó upload thư mục `build/` lên Vercel, Netlify (đều có HTTPS miễn phí).

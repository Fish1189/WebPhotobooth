import React, { useState, useEffect } from 'react';
import { FRAMES, PATTERNS } from '../config';
import { drawBackground, drawFrame } from '../canvasHelpers';
import './ResultScreen.css';

// Phải khớp với LAYOUTS trong SetupScreen.js
const LAYOUTS = {
  2: [
    { id: 'vertical',   cols: 1, rows: 2 },
    { id: 'horizontal', cols: 2, rows: 1 },
  ],
  3: [
    { id: 'vertical',   cols: 1, rows: 3 },
    { id: 'horizontal', cols: 3, rows: 1 },
  ],
  4: [
    { id: 'vertical',   cols: 1, rows: 4 },
    { id: 'horizontal', cols: 4, rows: 1 },
    { id: '2x2',        cols: 2, rows: 2 },
  ],
  6: [
    { id: 'vertical',   cols: 1, rows: 6 },
    { id: 'horizontal', cols: 6, rows: 1 },
    { id: '2x3',        cols: 2, rows: 3 },
    { id: '3x2',        cols: 3, rows: 2 },
  ],
};

// ─────────────────────────────────────────────
// Tính padding ảnh thực dựa vào loại frame
// Polaroid cần thêm padding để ảnh nằm bên trong viền
// Trả về { top, right, bottom, left } tính theo % của cell size
// ─────────────────────────────────────────────
function getFramePadding(frameId, cellW, cellH) {
  const cfg = FRAMES.find(f => f.id === frameId);
  if (!cfg || cfg.type === 'none' || !frameId) {
    return { top: 0, right: 0, bottom: 0, left: 0 };
  }

  if (cfg.type === 'polaroid') {
    // Polaroid: 4 cạnh đều có padding, cạnh dưới dày hơn để có vùng chữ
    const pad    = Math.round(cellW * 0.06);
    const bottom = Math.round(cellW * 0.18);
    return { top: pad, right: pad, bottom: bottom, left: pad };
  }

  // Các frame khác (simple, corner, pattern): ảnh vẽ full, frame vẽ đè lên
  return { top: 0, right: 0, bottom: 0, left: 0 };
}

/**
 * Màn hình 3: Ghép ảnh theo layout + tất cả combo frame/pattern + download
 * Props:
 *   photos    — mảng base64 ảnh đã chụp
 *   settings  — { count, layoutId, frameId, patternId }
 *   onRetry() — quay lại màn hình đầu
 */
function ResultScreen({ photos, settings, onRetry }) {
  const [resultUrl, setResultUrl] = useState(null);
  const [building,  setBuilding]  = useState(true);

  useEffect(() => {
    if (photos.length > 0) buildStrip();
  }, []);

  async function buildStrip() {
    setBuilding(true);

    // Bước 1: Load ảnh + chờ font (cần cho footer tiếng Việt)
    const [imgs] = await Promise.all([
      Promise.all(
        photos.map(src => new Promise((resolve, reject) => {
          const img = new Image();
          img.onload  = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        }))
      ),
      document.fonts.ready,
    ]);

    // Bước 2: Lấy layout
    const layoutList = LAYOUTS[settings.count] || LAYOUTS[4];
    const layout = layoutList.find(l => l.id === settings.layoutId) || layoutList[0];
    const { cols, rows } = layout;

    // Bước 3: Kích thước canvas
    // Chuẩn hóa kích thước mỗi ô theo ảnh đầu tiên
    const PAD    = 24;   // padding ngoài cùng
    const GAP    = 14;   // khoảng cách giữa ảnh
    const FOOTER = 44;   // vùng footer phía dưới

    // Giới hạn kích thước tối đa để ảnh không quá nặng
    const MAX_CELL = 800;
    const rawW = imgs[0].width;
    const rawH = imgs[0].height;
    const scale = Math.min(1, MAX_CELL / Math.max(rawW, rawH));
    const CELL_W = Math.round(rawW * scale);
    const CELL_H = Math.round(rawH * scale);

    const canvasW = PAD * 2 + cols * CELL_W + (cols - 1) * GAP;
    const canvasH = PAD * 2 + rows * CELL_H + (rows - 1) * GAP + FOOTER;

    // Bước 4: Tạo canvas
    const canvas = document.createElement('canvas');
    canvas.width  = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');

    // Bước 5: Vẽ nền — hoạt động với tất cả 28 pattern
    drawBackground(ctx, canvasW, canvasH, settings.patternId);

    // Bước 6: Với frame Polaroid → vẽ nền polaroid trước (dưới ảnh)
    // Với các frame khác → bỏ qua bước này
    const frameCfg = FRAMES.find(f => f.id === settings.frameId);
    const isPolaroid = frameCfg && frameCfg.type === 'polaroid';

    if (isPolaroid) {
      // Vẽ nền polaroid cho từng ô TRƯỚC khi vẽ ảnh
      imgs.forEach((_, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = PAD + col * (CELL_W + GAP);
        const y = PAD + row * (CELL_H + GAP);
        ctx.save();
        ctx.translate(x, y);
        drawFrame(ctx, CELL_W, CELL_H, settings.frameId);
        ctx.restore();
      });
    }

    // Bước 7: Tính vùng ảnh thực (co lại nếu là Polaroid)
    const fp = getFramePadding(settings.frameId, CELL_W, CELL_H);

    // Vẽ từng ảnh
    imgs.forEach((img, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);

      // Góc trên trái của ô
      const cellX = PAD + col * (CELL_W + GAP);
      const cellY = PAD + row * (CELL_H + GAP);

      // Vùng ảnh thực trong ô (trừ padding của frame)
      const imgX = cellX + fp.left;
      const imgY = cellY + fp.top;
      const imgW = CELL_W - fp.left - fp.right;
      const imgH = CELL_H - fp.top  - fp.bottom;

      // Shadow nhẹ cho ảnh (tắt nếu polaroid vì đã có shadow riêng)
      if (!isPolaroid) {
        ctx.shadowColor   = 'rgba(0,0,0,0.13)';
        ctx.shadowBlur    = 10;
        ctx.shadowOffsetY = 4;
      }

      ctx.drawImage(img, imgX, imgY, imgW, imgH);
      ctx.shadowBlur    = 0;
      ctx.shadowOffsetY = 0;
    });

    // Bước 8: Vẽ frame lên ảnh (chỉ các frame không phải Polaroid)
    // Polaroid đã vẽ ở bước 6
    if (!isPolaroid) {
      imgs.forEach((_, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = PAD + col * (CELL_W + GAP);
        const y = PAD + row * (CELL_H + GAP);
        ctx.save();
        ctx.translate(x, y);
        drawFrame(ctx, CELL_W, CELL_H, settings.frameId);
        ctx.restore();
      });
    }

    // Bước 9: Footer
    const footerColor = _getFooterColor(settings.patternId);
    ctx.fillStyle = footerColor;
    ctx.font = `${Math.max(12, Math.round(canvasW * 0.022))}px 'Be Vietnam Pro', sans-serif`;
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✿ photobooth', canvasW / 2, canvasH - FOOTER / 2);

    // Bước 10: Xuất PNG
    setResultUrl(canvas.toDataURL('image/png'));
    setBuilding(false);
  }

  function handleDownload() {
    const a    = document.createElement('a');
    a.href     = resultUrl;
    a.download = `photobooth_${Date.now()}.png`;
    a.click();
  }

  return (
    <div className="result-screen">
      <h2 className="result-title">✿ Strip của bạn</h2>

      <div className="result-canvas-wrap">
        {resultUrl
          ? <img src={resultUrl} alt="Photo strip" />
          : (
            <div className="result-loading">
              <div className="loading-spinner" />
              <span>Đang ghép ảnh...</span>
            </div>
          )
        }
      </div>

      <div className="action-row">
        <button
          className="download-btn"
          onClick={handleDownload}
          disabled={!resultUrl}
        >
          ↓ Tải ảnh về
        </button>
        <button className="retry-btn" onClick={onRetry}>
          Chụp lại
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Chọn màu chữ footer phù hợp với nền
// Nền tối → chữ sáng, nền sáng → chữ tối
// ─────────────────────────────────────────────
function _getFooterColor(patternId) {
  const darkPatterns = ['black'];
  if (darkPatterns.includes(patternId)) return 'rgba(255,255,255,0.6)';
  return 'rgba(100,60,50,0.5)';
}

export default ResultScreen;